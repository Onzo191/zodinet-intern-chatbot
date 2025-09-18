import { ConversationHandoverStatus, DocumentStatus } from "./enums";

export interface DocumentEventData {
  siteId: string;
  type: DocumentStatus.PROCESSING | DocumentStatus.READY;
  documentId: string;
  filename: string;
  status: DocumentStatus.PROCESSING | DocumentStatus.READY;
  processedAt?: Date;
  userId: string;
}

export interface NotificationEventData {
  type: string;
  conversationId: string;
  assignedAgentId?: string;
  handoverStatus?: ConversationHandoverStatus;
  siteName: string;
  visitorName?: string;
  message?: string;
  messagePreview?: string; // For message events
  timestamp: Date;
  senderType?: string;
}
