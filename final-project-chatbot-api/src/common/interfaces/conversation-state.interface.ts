import { BaseMessage } from '@langchain/core/messages';
import { ConversationHandoverStatus } from '../enums/conversation-handover-status.enum';

export interface IConversationState {
  messages: BaseMessage[];
  conversationId: string;
  handoverStatus: ConversationHandoverStatus;
  siteId: string;
  topicTags?: string[];
}
