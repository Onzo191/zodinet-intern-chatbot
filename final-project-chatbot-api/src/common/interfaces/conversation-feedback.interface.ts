import { ConversationHandoverStatus } from '../enums/conversation-handover-status.enum';

export interface IConversationFeedback {
  rating: number;
  prefer:
    | ConversationHandoverStatus.AGENT
    | ConversationHandoverStatus.BOT
    | 'OVERALL';
  feedback: string;
}
