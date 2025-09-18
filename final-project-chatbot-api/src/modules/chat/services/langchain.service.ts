import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { StateGraph, Annotation } from '@langchain/langgraph';
import { BaseMessage, AIMessage, HumanMessage } from '@langchain/core/messages';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { OpenAIService } from './openai.service';

// import { SiteService } from 'src/modules/site/site.service';
const Fuse = require('fuse.js');
import { ConversationHandoverStatus } from 'src/common/enums/conversation-handover-status.enum';
import { KnowledgeBaseChunkService } from 'src/modules/knowledge-base-chunk/services/knowledge-base-chunk.service';
import { KnowledgeBaseChunk } from 'src/modules/knowledge-base-chunk/entities/knowledge-base-chunk.entity';
import { SearchSimilarResult } from 'src/common/interfaces/similar-search.interface';
import { VectorStoreService } from '../../knowledge-base-chunk/services/vector-store.service';
import { ProductCardService } from '../../product-card/product-card.service';
import { SOCKET_EVENTS } from '../../../common/constants/socket-constants';
import e from 'express';
import { SiteService } from '../../site/site.service';
import { generateSiteInfoPrompt } from '../prompts/site-prompt';

export type ConversationState = typeof ConversationStateAnnotation.State;
const ConversationStateAnnotation = Annotation.Root({
  visitorName: Annotation<string>({
    reducer: (left, right) => right,
    default: () => '',
  }),
  messages: Annotation<BaseMessage[]>({
    reducer: (
      left: BaseMessage[],
      right: BaseMessage | BaseMessage[],
    ): BaseMessage[] => {
      return Array.isArray(right) ? [...left, ...right] : [...left, right];
    },
    default: () => [],
  }),
  conversationId: Annotation<string>({
    reducer: (left, right) => right,
    default: () => '',
  }),
  conversationHandoverStatus: Annotation<ConversationHandoverStatus>({
    reducer: (left, right) => right,
    default: () => ConversationHandoverStatus.BOT,
  }),
  siteId: Annotation<string>({
    reducer: (left, right) => right,
    default: () => '',
  }),
  userIntent: Annotation<string>({
    reducer: (left, right) => right,
    default: () => '',
  }),
  knowledgeBase: Annotation<string[]>({
    reducer: (left, right) => right,
    default: () => [],
  }),
  tokenUsage: Annotation<number>({
    reducer: (left, right) => left + right,
    default: () => 0,
  }),
  conversationSummarization: Annotation<string>({
    reducer: (left, right) => right,
    default: () => '',
  }),
  productsToRetrieve: Annotation<string[]>({
    reducer: (left, right) => right,
    default: () => [],
  }),
  botError: Annotation<boolean>({
    reducer: (left, right) => right,
    default: () => false,
  }),
});

@Injectable()
export class LangchainService {
  private graph: ReturnType<typeof StateGraph.prototype.compile>;
  constructor(
    private readonly openAIService: OpenAIService,
    private readonly eventEmitter: EventEmitter2,
    private readonly KBChunkService: KnowledgeBaseChunkService,
    private readonly vectorStoreService: VectorStoreService,
    private readonly productCardService: ProductCardService,
    private readonly siteService: SiteService,
  ) {
    const graphBuilder = new StateGraph(ConversationStateAnnotation);

    // Node: initial_support
    const initialSupportNode = async (
      state: typeof ConversationStateAnnotation.State,
    ) => {
      if (
        state.conversationHandoverStatus === ConversationHandoverStatus.AGENT ||
        state.conversationHandoverStatus ===
          ConversationHandoverStatus.UNASSIGNED
      ) {
        return {
          next: '__end__',
        };
      }
      if (state.messages.length === 0) {
        return {
          ...state,
          messages: [new AIMessage('How can i help you?')],
          conversationHandoverStatus: ConversationHandoverStatus.BOT,
        };
      }

      const testResult = await this.openAIService.testConnection();
      return {
        botError: !testResult,
      };
    };

    const keywordFuzzyMatching = (msgContent: string) => {
      const keywords = ['agent', 'human'];

      const fuse = new Fuse(keywords, {
        threshold: 0.7,
        includeScore: true,
        ignoreLocation: true,
        minMatchCharLength: 3,
      });

      // Split sentence into words and check each word
      const words = msgContent.toLowerCase().split(/\s+/);
      const matches = words.flatMap((word) => fuse.search(word));

      // If we find matches with good confidence, proceed to stringMatchingNode
      if (matches.length > 0) {
        return true;
      }
      return false;
    };

    const stringMatching = (msgContent: string) => {
      const messageContent = msgContent.toLowerCase();

      // Define clear request patterns that obviously want human assistance
      const clearRequestPatterns = [
        { pattern: 'i need an agent', weight: 1 },
        { pattern: 'i want to talk to agent', weight: 1 },
        { pattern: 'connect me to agent', weight: 1 },
        { pattern: 'transfer me to agent', weight: 1 },
        { pattern: 'i need human support', weight: 1 },
        { pattern: 'get me human help', weight: 1 },
        { pattern: 'speak with representative', weight: 1 },
        { pattern: 'talk to operator', weight: 1 },
        { pattern: 'can i see an agent', weight: 1 },
        { pattern: 'can i talk to human', weight: 1 },
        { pattern: 'need customer service', weight: 1 },
      ];

      // Configure Fuse for clear pattern matching
      const fuse = new Fuse(clearRequestPatterns, {
        keys: ['pattern'],
        threshold: 0.2, // Stricter matching for clear cases
        includeScore: true,
        ignoreLocation: true,
        minMatchCharLength: 4,
      });

      // Search for matches in the message content
      const results = fuse.search(messageContent);
      if (results.length > 0) {
        return true;
      }
      return false;
    };

    const intentDetectionNode = async (
      state: typeof ConversationStateAnnotation.State,
    ) => {
      const lastMsgs = state.messages.slice(-3); // Get last 3 messages (or fewer if not enough)
      if (
        lastMsgs.length > 0 &&
        lastMsgs[lastMsgs.length - 1] instanceof HumanMessage
      ) {
        const result = await this.openAIService.detectIntent(lastMsgs);
        console.log('Intent detection token count:::', result.tokenUsage);
        return {
          userIntent: result.intent,
          productsToRetrieve: result.products ?? [],
          tokenUsage: result.tokenUsage,
        };
      }
    };

    // Node: chatbot
    const chatbotNode = async (
      state: typeof ConversationStateAnnotation.State,
    ) => {
      if (state.messages.length > 0) {
        const lastMessage = state.messages[state.messages.length - 1];
        if (lastMessage instanceof HumanMessage) {
          if (!state.siteId) {
            throw new Error('Site ID is missing in conversation state');
          }

          const siteInfo = await this.siteService.findInfo(state.siteId);
          const sitePrompt = generateSiteInfoPrompt(siteInfo);

          this.eventEmitter.emit(
            SOCKET_EVENTS.CHATBOT.START_STREAMING,
            state.conversationId,
          );
          const stream = await this.openAIService.streamResponse(
            state.messages,
            sitePrompt ?? undefined,
            state.visitorName,
            state.conversationSummarization,
          );
          let generatedAnswer = '';
          let responseTokenUsage = 0;
          for await (const chunk of stream) {
            // You can adjust the event name and payload as needed
            this.eventEmitter.emit(SOCKET_EVENTS.CHATBOT.STREAMING, {
              conversationId: state.conversationId,
              chunk:
                typeof chunk.content === 'string'
                  ? chunk.content
                  : JSON.stringify(chunk.content),
            });
            generatedAnswer +=
              typeof chunk.content === 'string'
                ? chunk.content
                : JSON.stringify(chunk.content);
            if (chunk.usage_metadata?.total_tokens !== undefined) {
              responseTokenUsage += chunk.usage_metadata?.total_tokens;
            }
          }

          return {
            messages: [new AIMessage(generatedAnswer)],
            tokenUsage: responseTokenUsage,
          };
        }
      }
    };

    const retrieveKnowledgebaseChunksNode = async (
      state: typeof ConversationStateAnnotation.State,
    ) => {
      const lastMsg = state.messages[state.messages.length - 1];
      const lastMsgContent =
        typeof lastMsg.content === 'string'
          ? lastMsg.content
          : JSON.stringify(lastMsg.content);
      const result = await this.vectorStoreService.findSimilarBySite(
        lastMsgContent,
        state.siteId,
        2,
      );
      console.log('Similar search result:::', result);
      const retrievedProductCards =
        await this.productCardService.getProductInfoByNameList(
          state.productsToRetrieve,
          state.siteId,
        );
      console.log('Products card:::', retrievedProductCards);

      const productInfo = retrievedProductCards
        .map(
          (product) =>
            `Product: ${product.name}
Price: ${product.currency} ${product.price}
Description: ${product.description}
Product URL: ${product.productUrl}
Image: {{imageKey:${product.s3Key}}}
${product.specs ? `\nSpecs: ${JSON.stringify(product.specs)}` : ''}`,
        )
        .join('\n\n');

      const updatedKnowledgeBase = result
        .map(([doc, _score]) => doc.pageContent)
        .filter(Boolean);

      // Add product information to knowledge base if any products were found
      if (productInfo) {
        updatedKnowledgeBase.push(`Available Products:\n${productInfo}`);
      }

      console.log('Knowledge base:::', updatedKnowledgeBase);

      return {
        knowledgeBase: updatedKnowledgeBase,
      };
    };

    const chatbotReplyWithKBNode = async (
      state: typeof ConversationStateAnnotation.State,
    ) => {
      console.log('Reply with KB bot');
      if (state.messages.length > 0) {
        const lastMessage = state.messages[state.messages.length - 1];
        if (lastMessage instanceof HumanMessage) {
          if (!state.siteId) {
            throw new Error('Site ID is missing in conversation state');
          }
          const siteInfo = await this.siteService.findInfo(state.siteId);
          const sitePrompt = generateSiteInfoPrompt(siteInfo);
          this.eventEmitter.emit(
            SOCKET_EVENTS.CHATBOT.START_STREAMING,
            state.conversationId,
          );

          const stream =
            await this.openAIService.streamKnowledgeBaseSupportedResponse(
              state.messages,
              state.knowledgeBase,
              sitePrompt ?? undefined,
              state.visitorName,
              state.conversationSummarization,
            );
          let generatedAnswer = '';
          let responseTokenUsage = 0;

          for await (const chunk of stream) {
            // You can adjust the event name and payload as needed
            this.eventEmitter.emit(SOCKET_EVENTS.CHATBOT.STREAMING, {
              conversationId: state.conversationId,
              chunk:
                typeof chunk.content === 'string'
                  ? chunk.content
                  : JSON.stringify(chunk.content),
            });
            generatedAnswer +=
              typeof chunk.content === 'string'
                ? chunk.content
                : JSON.stringify(chunk.content);
            if (chunk.usage_metadata?.total_tokens !== undefined) {
              responseTokenUsage += chunk.usage_metadata?.total_tokens;
            }
          }
          return {
            messages: [new AIMessage(generatedAnswer)],
            tokenUsage: responseTokenUsage,
          };
        }
      }
    };

    const handleResponseType = (
      state: typeof ConversationStateAnnotation.State,
    ) => {
      this.eventEmitter.emit(
        SOCKET_EVENTS.CHATBOT.STOP_THINKING,
        state.conversationId,
      );
      if (state.userIntent === 'off_topic' || state.userIntent === 'harmful')
        return 'handleOffTopicOrHarmfulRequestNode';
      if (state.knowledgeBase.length !== 0) return 'chatbotReplyWithKBNode';
      return 'chatbotNode';
    };

    const requestHandoffNode = (
      state: typeof ConversationStateAnnotation.State,
    ) => {
      if (state.botError) {
        return {
          conversationHandoverStatus: ConversationHandoverStatus.UNASSIGNED,
          messages: [
            new AIMessage(
              'Chatbot is not available right now. An agent will support you shortly',
            ),
          ],
        };
      }
      return {
        conversationHandoverStatus: ConversationHandoverStatus.UNASSIGNED,
        messages: [new AIMessage('An agent will support you shortly')],
      };
    };

    // const handleIntentDetection = async (
    //   state: typeof ConversationStateAnnotation.State,
    // ) => {
    //   const lastMsg = state.messages[state.messages.length - 1];
    //   const lastMsgContent =
    //     typeof lastMsg.content === 'string'
    //       ? lastMsg.content
    //       : JSON.stringify(lastMsg.content);

    //   // // 1. If keyword fuzzy matching fails, go to chatbotNode
    //   // if (!keywordFuzzyMatching(lastMsgContent)) {
    //   //   return 'retrieveKnowledgebaseChunksNode';
    //   // }

    //   // // 2. If string matching passes, go to requestHandoffNode
    //   // if (stringMatching(lastMsgContent)) {
    //   //   return 'requestHandoffNode';
    //   // }

    //   // 3. If model intent detection passes, go to requestHandoffNode
    //   const modelDectectionResult = await modelIntentDetection(lastMsgContent);
    //   if (modelDectectionResult) {
    //     return 'requestHandoffNode';
    //   }

    //   // 4. Otherwise, go to chatbotNode
    //   return 'retrieveKnowledgebaseChunksNode';
    // };

    const handleOffTopicOrHarmfulRequestNode = (
      state: typeof ConversationStateAnnotation.State,
    ) => {
      if (state.userIntent === 'off_topic')
        return {
          messages: [
            new AIMessage(
              'I’m not able to respond to that. Let’s return to your consulting needs.',
            ),
          ],
        };
      return {
        messages: [
          new AIMessage(
            'That appears to be outside the scope of this consultation. Could you let me know what area you’d like to focus on?',
          ),
        ],
      };
    };

    const handleIntentionRouting = async (
      state: typeof ConversationStateAnnotation.State,
    ) => {
      console.log(state.userIntent);

      if (state.userIntent === 'greeting') {
        this.eventEmitter.emit(
          SOCKET_EVENTS.CHATBOT.STOP_THINKING,
          state.conversationId,
        );
        return 'chatbotNode';
      }
      if (state.userIntent === 'human_requested') {
        this.eventEmitter.emit(
          SOCKET_EVENTS.CHATBOT.STOP_THINKING,
          state.conversationId,
        );
        return 'requestHandoffNode';
      }
      return 'retrieveKnowledgebaseChunksNode';
    };

    const handleErrorDetectionRouting = (
      state: typeof ConversationStateAnnotation.State,
    ) => {
      if (state.botError) {
        this.eventEmitter.emit(
          SOCKET_EVENTS.CHATBOT.STOP_THINKING,
          state.conversationId,
        );
        return 'requestHandoffNode';
      }
      return 'intentDetectionNode';
    };

    const graph = graphBuilder
      .addNode('initialSupportNode', initialSupportNode)
      .addNode('intentDetectionNode', intentDetectionNode)
      .addNode(
        'retrieveKnowledgebaseChunksNode',
        retrieveKnowledgebaseChunksNode,
      )
      .addNode(
        'handleOffTopicOrHarmfulRequestNode',
        handleOffTopicOrHarmfulRequestNode,
      )
      .addNode('chatbotNode', chatbotNode)
      .addNode('chatbotReplyWithKBNode', chatbotReplyWithKBNode)

      .addNode('requestHandoffNode', requestHandoffNode)

      .addEdge('__start__', 'initialSupportNode')
      .addConditionalEdges('initialSupportNode', handleErrorDetectionRouting)
      .addConditionalEdges('intentDetectionNode', handleIntentionRouting)
      .addConditionalEdges(
        'retrieveKnowledgebaseChunksNode',
        handleResponseType,
      )
      .addEdge('handleOffTopicOrHarmfulRequestNode', '__end__')
      .addEdge('chatbotReplyWithKBNode', '__end__')
      .addEdge('chatbotNode', '__end__')
      .addEdge('requestHandoffNode', '__end__')
      .compile();

    this.graph = graph;
  }
  public async processMessage(
    state: ConversationState,
  ): Promise<ConversationState> {
    if (!this.graph) {
      throw new ServiceUnavailableException('Try again later');
    }
    const result = await this.graph.invoke(state);
    return result;
  }
  public async summarizeConversation(
    conversation: { messages: BaseMessage[] },
    prevSummary?: string,
  ): Promise<string> {
    if (!conversation.messages || conversation.messages.length === 0) {
      return 'No conversation to summarize.';
    }
    let messages = conversation.messages;
    let summaryPrompt = [
      'You are a helpful assistant. Summarize the following conversation, which may include a visitor (customer), a bot, and a human agent.',
      'For the summary, capture the main topics, important questions, answers, requests, and any handover between bot and agent.',
      'Be concise but include all key details and outcomes. Limit the summary to about 3 lines, but make sure it is clear and useful for a returning agent or bot to quickly understand the conversation context.',
    ].join(' ');
    if (prevSummary) {
      summaryPrompt = [
        'You are a helpful assistant. Here is the existing summary of the conversation so far:',
        `"""${prevSummary}"""`,
        'Update and expand this summary to include the following new conversation messages.',
        'For the summary, capture the main topics, important questions, answers, requests, and any handover between bot and agent.',
        'Be concise but include all key details and outcomes. Limit the summary to about 3 lines, but make sure it is clear and useful for a returning agent or bot to quickly understand the conversation context.',
      ].join(' ');
      messages = [
        new AIMessage(`Previous summary: ${prevSummary}`),
        ...conversation.messages,
      ];
    }
    const response = await this.openAIService.generateResponse(
      messages,
      summaryPrompt,
    );
    const summary = Array.isArray(response.content)
      ? response.content
          .map((c) => (typeof c === 'string' ? c : JSON.stringify(c)))
          .join(' ')
      : String(response.content);
    return summary;
  }
}
