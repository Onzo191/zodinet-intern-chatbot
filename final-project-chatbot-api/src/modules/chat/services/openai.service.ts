/* eslint-disable */
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ChatOpenAI } from '@langchain/openai';
import {
  BaseMessage,
  AIMessage,
  HumanMessage,
  SystemMessage,
  isAIMessage,
  isHumanMessage,
  AIMessageChunk,
} from '@langchain/core/messages';
import { ChatPromptTemplate, PromptTemplate } from '@langchain/core/prompts';
import OpenAI from 'openai';
import {
  intentPrompt,
  satisfactionPrompt,
  harmfulInputDetectionPrompt,
  offTopicDetectionPrompt,
  kbResponsePrompt,
  responsePromptTemplate,
  kbResponsePromptTemplate,
  intentDetectionPromptTemplate,
} from '../prompts/chatbot.prompt';
import { summarizeConversationPrompt } from '../prompts/summarize-conversation.prompt';
import { ChatPromptValue } from '@langchain/core/prompt_values';

interface SatisfactionResult {
  score: number;
  explanation: string;
}

interface IntentDetectionResult {
  intent: string;
  confidence: number;
  reason: string;
  products?: string[];
  tokenUsage: number;
}

@Injectable()
export class OpenAIService {
  private responseModel: ChatOpenAI;
  private intentModel: ChatOpenAI;
  private intentChain: ReturnType<ChatPromptTemplate['pipe']>;
  private satisfactionChain: ReturnType<ChatPromptTemplate['pipe']>;
  private summarizeChain: ReturnType<PromptTemplate['pipe']>;
  private responseChain: ReturnType<ChatPromptTemplate['pipe']>;
  private kbResponseChain: ReturnType<ChatPromptTemplate['pipe']>;
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    // ------------------- Models -------------------
    this.responseModel = new ChatOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      modelName: 'gpt-4o-mini',
      temperature: 0.7,
    });

    this.intentModel = new ChatOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      modelName: 'gpt-5-nano',
    });

    // ------------------- Prompts -------------------

    // ------------------- Chains using pipe -------------------
    this.intentChain = intentDetectionPromptTemplate.pipe(this.intentModel);
    this.satisfactionChain = satisfactionPrompt.pipe(this.intentModel);
    this.summarizeChain = summarizeConversationPrompt.pipe(this.responseModel);
    this.responseChain = responsePromptTemplate.pipe(this.responseModel);
    this.kbResponseChain = kbResponsePromptTemplate.pipe(this.responseModel);
  }

  // ------------------- Helpers -------------------
  private extractContent(message: AIMessage): string {
    if (typeof message.content === 'string') return message.content;
    if (Array.isArray(message.content))
      return message.content
        .map((c) => (typeof c === 'string' ? c : ((c as any).text ?? '')))
        .join(' ');
    if (
      message.content &&
      typeof message.content === 'object' &&
      'text' in message.content
    )
      return (message.content as { text?: string }).text ?? '';
    return '';
  }

  // ------------------- Chat Response -------------------
  async generateResponse(
    messages: BaseMessage[],
    prompt?: string,
    visitorName?: string,
    conversationSummary?: string,
  ): Promise<AIMessage> {
    const visitorInfo = visitorName
      ? `The visitor's name is ${visitorName}. If asked, respond with it.`
      : '';

    const conversationContext =
      conversationSummary && conversationSummary !== ''
        ? `\n\nPrevious conversation context: ${conversationSummary}`
        : '';
    console.log('Context:::', conversationContext);
    const result = await this.responseChain.invoke({
      visitor_info: visitorInfo,
      harmful_detection: harmfulInputDetectionPrompt,
      custom_prompt: prompt || '',
      conversation_context: conversationContext,
      messages: messages,
    });
    if (result instanceof AIMessage) {
      return result;
    }
    throw new InternalServerErrorException('AI Response error');
  }

  async generateKnowledgeBaseSupportedResponse(
    messages: BaseMessage[],
    knowledgeBase: string[],
    prompt?: string,
    visitorName?: string,
    conversationSummary?: string,
  ): Promise<AIMessage> {
    if (knowledgeBase.length === 0) {
      throw new BadRequestException('Empty knowledge base detected');
    }

    const formattedKbPrompt = await kbResponsePrompt.format({
      retrieved_chunks: knowledgeBase.join('\n'),
    });

    const visitorInfo = visitorName
      ? `The visitor's name is ${visitorName}. If asked, respond with it.`
      : '';

    const conversationContext =
      conversationSummary && conversationSummary !== ''
        ? `\n\nPrevious conversation context: ${conversationSummary}`
        : '';
    console.log('Context:::', conversationContext);
    const result = await this.kbResponseChain.invoke({
      visitor_info: visitorInfo,
      kb_prompt: formattedKbPrompt,
      custom_prompt: prompt || '',
      conversation_context: conversationContext,
      messages: messages,
    });
    if (result instanceof AIMessage) {
      return result;
    }
    throw new InternalServerErrorException('AI Response error');
  }

  async streamResponse(
    messages: BaseMessage[],
    prompt?: string,
    visitorName?: string,
    conversationSummary?: string,
  ): Promise<AsyncIterable<AIMessageChunk>> {
    const visitorInfo = visitorName
      ? `The visitor's name is ${visitorName}. If asked, respond with it.`
      : '';

    const conversationContext =
      conversationSummary && conversationSummary !== ''
        ? `\n\nPrevious conversation context: ${conversationSummary}`
        : '';
    console.log('Context:::', conversationContext);
    try {
      const stream = await this.responseChain.stream({
        visitor_info: visitorInfo,
        harmful_detection: harmfulInputDetectionPrompt,
        custom_prompt: prompt || '',
        conversation_context: conversationContext,
        messages: messages,
      });
      return stream as AsyncIterable<AIMessageChunk>;
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  async streamKnowledgeBaseSupportedResponse(
    messages: BaseMessage[],
    knowledgeBase: string[],
    prompt?: string,
    visitorName?: string,
    conversationSummary?: string,
  ): Promise<AsyncIterable<AIMessageChunk>> {
    if (knowledgeBase.length === 0) {
      throw new BadRequestException('Empty knowledge base detected');
    }

    const formattedKbPrompt = await kbResponsePrompt.format({
      retrieved_chunks: knowledgeBase.join('\n'),
    });
    const visitorInfo = visitorName
      ? `The visitor's name is ${visitorName}. If asked, respond with it.`
      : '';

    const conversationContext =
      conversationSummary && conversationSummary !== ''
        ? `\n\nPrevious conversation context: ${conversationSummary}`
        : '';
    console.log('Context:::', conversationContext);
    try {
      const stream = await this.kbResponseChain.stream({
        visitor_info: visitorInfo,
        kb_prompt: formattedKbPrompt,
        custom_prompt: prompt || '',
        conversation_context: conversationContext,
        messages: messages,
      });
      return stream as AsyncIterable<AIMessageChunk>;
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  // ------------------- Intent Detection -------------------
  async detectIntent(msg: BaseMessage[]): Promise<IntentDetectionResult> {
    try {
      console.log('Message before intent detection:::', msg);

      // Add error handling around the invoke call
      let result: AIMessage;
      try {
        // Pass the array as 'messages' instead of 'message'
        result = (await this.intentChain.invoke({
          messages: msg,
        })) as AIMessage;
      } catch (invokeError) {
        console.error('Error during intent chain invoke:', invokeError);
        console.error('Error message:', invokeError.message);
        console.error('Error stack:', invokeError.stack);

        // Return fallback result instead of throwing
        return {
          intent: 'unknown',
          confidence: 0,
          reason: `Intent chain invoke error: ${invokeError.message}`,
          products: [],
          tokenUsage: 0,
        };
      }

      console.log('Intent detection raw result:::', result);

      // Extract the AI response content
      const rawText =
        result instanceof AIMessage
          ? this.extractContent(result)
          : String(result);

      console.log('Extracted raw text:', rawText);

      // Parse JSON response from the AI model
      let jsonString: string | null = null;
      const match = rawText.match(/\{[\s\S]*\}/);
      if (match) {
        jsonString = match[0];
      }

      if (!jsonString) {
        console.error('No JSON found in raw text:', rawText);
        return {
          intent: 'unknown',
          confidence: 0,
          reason: 'Model returned empty or invalid response',
          products: [],
          tokenUsage: 0,
        };
      }

      let parsedResult: {
        intent?: string;
        confidence?: number;
        reason?: string;
        products?: string[];
      };
      try {
        parsedResult = JSON.parse(jsonString);
        console.log('Successfully parsed JSON:', parsedResult);
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        console.error('Failed to parse JSON string:', jsonString);
        return {
          intent: 'unknown',
          confidence: 0,
          reason: 'Model returned invalid JSON',
          products: [],
          tokenUsage: 0,
        };
      }

      // Validate and structure the response according to IntentDetectionResult
      const intentResult: IntentDetectionResult = {
        intent: parsedResult.intent ?? 'unknown',
        confidence:
          typeof parsedResult.confidence === 'number'
            ? parsedResult.confidence
            : 0,
        reason: parsedResult.reason ?? 'No reason provided',
        products: Array.isArray(parsedResult.products)
          ? parsedResult.products
          : [],
        tokenUsage:
          result.usage_metadata?.total_tokens !== undefined
            ? result.usage_metadata?.total_tokens
            : 0,
      };

      console.log('Final intent result:', intentResult);
      return intentResult;
    } catch (error) {
      console.error('Outer catch - Error during intent detection:', error);
      console.error('Outer catch - Error message:', error.message);
      console.error('Outer catch - Error stack:', error.stack);

      return {
        intent: 'unknown',
        confidence: 0,
        reason: `Error during intent detection: ${error.message}`,
        products: [],
        tokenUsage: 0,
      };
    }
  }

  // ------------------- Satisfaction -------------------
  async judgeConversation(
    messages: BaseMessage[],
  ): Promise<SatisfactionResult> {
    const conversation = messages
      .map((msg) => {
        const contentToStr = (content: unknown) => {
          if (typeof content === 'string') return content;
          if (Array.isArray(content))
            return content.map(contentToStr).join(' ');
          if (content && typeof content === 'object' && 'text' in content)
            return (content as { text?: string }).text ?? '';
          return String(content);
        };

        if (isAIMessage(msg)) return `AI: ${contentToStr(msg.content)}`;
        if (isHumanMessage(msg)) return `Human: ${contentToStr(msg.content)}`;
        return `Unknown: ${contentToStr((msg as { content?: unknown }).content)}`;
      })
      .join('\n');

    const rawMessage = await this.satisfactionChain.invoke({ conversation });
    const rawStr =
      rawMessage instanceof AIMessage
        ? this.extractContent(rawMessage)
        : String(rawMessage);

    const match = rawStr.match(
      /Score:\s*(\d)\s*[\r\n]+Explanation:\s*([\s\S]+)/i,
    );
    if (!match) throw new Error(`Failed to parse satisfaction:\n${rawStr}`);

    return {
      score: parseInt(match[1], 10),
      explanation: match[2].trim(),
    };
  }

  async getEmbedding(text: string): Promise<number[]> {
    const response = await this.client.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });

    return response.data[0].embedding;
  }
  async summarizeConversation(
    messages: BaseMessage[],
    previousSummary?: string,
  ): Promise<string> {
    const conversation = messages
      .map((msg) => {
        const contentToStr = (content: unknown) => {
          if (typeof content === 'string') return content;
          if (Array.isArray(content))
            return content.map(contentToStr).join(' ');
          if (content && typeof content === 'object' && 'text' in content)
            return (content as { text?: string }).text ?? '';
          return String(content);
        };

        if (isAIMessage(msg)) return `AI: ${contentToStr(msg.content)}`;
        if (isHumanMessage(msg)) return `Human: ${contentToStr(msg.content)}`;
        return `Unknown: ${contentToStr((msg as { content?: unknown }).content)}`;
      })
      .join('\n');

    const result = await this.summarizeChain.invoke({
      conversation,
      previous_summary: previousSummary || 'No previous conversation summary.',
    });

    return this.extractContent(result as AIMessage);
  }
  async testConnection(): Promise<boolean> {
    try {
      // Simple test: get model list (requires minimal permissions)
      const models = await this.client.models.list();
      if (models && Array.isArray(models.data) && models.data.length > 0) {
        return true;
      }
      throw new Error('No models returned from OpenAI API');
    } catch (error) {
      console.error('OpenAI connection test failed:', error);
      throw new InternalServerErrorException(
        `OpenAI connection test failed: ${error.message}`,
      );
    }
  }
}
