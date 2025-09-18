// Base entity interfaces matching backend
import {
  ConversationHandoverStatus,
  ConversationStatus,
  DocumentStatus,
  EmbeddingStatus,
  KnowledgeBaseStatus,
  NotificationType,
  SenderType,
  UserRole,
} from "./enums";
export interface BusinessHours {
  monday?: { open: string; close: string };
  tuesday?: { open: string; close: string };
  wednesday?: { open: string; close: string };
  thursday?: { open: string; close: string };
  friday?: { open: string; close: string };
  saturday?: { open: string; close: string };
  sunday?: { open: string; close: string };
  timezone: string;
}

export interface ContactInfo {
  email?: string;
  phone?: string;
  address?: string;
  socialMedia?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
}

export interface IUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  skillTags?: string[];
  isOnBreak?: boolean;
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string;
  avatar?: string | null;
  bio?: string | null;
  availabilityStatus?: import("./enums").AgentAvailabilityStatus;
  organization?: IOrganization | null;
  sites?: ISite[];
  assignedConversations?: IConversation[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IOrganization {
  id: string;
  name: string;
  slug: string;
  sites?: ISite[];
  users?: IUser[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IProductCard {
  id: string;
  organizationId: string;
  organization: IOrganization;
  siteId: string;
  site: ISite;
  name: string;
  description: string;
  specs: Record<string, any>;
  price: string;
  currency: string;
  s3Key: string;
  productUrl: string;
  isActive: boolean;
  createdById: string | null;
  createdBy?: IUser | null;
  updatedById: string | null;
  updatedBy?: IUser | null;
  documents: IDocument[];
  kbChunks: IKnowledgeBaseChunk[];
  notifications: Notification[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductCardCreate {
  name: string;
  description?: string;
  specs?: Record<string, any>;
  price?: string | number;
  currency?: string;
  productUrl?: string;
  organizationId?: string;
  siteId?: string;
  createdById?: string | null;
  isActive?: boolean;
}

export interface ISite {
  isActive: boolean;
  id: string;
  name: string;
  url: string;
  knowledgeBaseStatus: KnowledgeBaseStatus;
  businessHours?: BusinessHours;
  contactInfo?: ContactInfo;
  description?: string;
  chatbotInstructions?: string;
  timezone: string;
  enable: boolean;
  owner: IUser;
  organization: IOrganization;
  documents?: IDocument[];
  chunks: IKnowledgeBaseChunk[];
  conversations: IConversation[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IDocument {
  id: string;
  title: string;
  type: string;
  filePath: string;
  status: DocumentStatus;
  embeddingStatus: EmbeddingStatus;
  site: ISite;
  siteId: string;
  chunks: IKnowledgeBaseChunk[];
  uploadedAt: Date;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IKnowledgeBaseChunk {
  id: string;
  siteId: string;
  documentId: string;
  content?: string;
  embedding?: number[];
  metadata?: Record<string, any>;
  chunkIndex?: number;
  site: ISite;
  document: IDocument;
  createdAt: Date;
  updatedAt: Date;
}

export interface IConversation {
  id: string;
  visitorName: string;
  visitorEmail: string;
  status: ConversationStatus;
  handoverStatus: ConversationHandoverStatus;
  assignedAgent?: IUser;
  unassignedAt?: Date;
  lastMessageAt?: Date;
  closedAt?: Date;
  archived: boolean;
  archivedAt?: Date;
  summary?: string;
  initialMessages: string;
  site: ISite;
  siteId: string;
  feedback?: IFeedback;
  messages: IMessage[];
  topicTags: string[];
  startedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MessageMetadata {
  totalTokenUsage: number;
}

export interface IFeedback {
  rating: number; // 1-5
  prefer:
    | ConversationHandoverStatus.AGENT
    | ConversationHandoverStatus.BOT
    | "OVERALL";
  feedback: string;
}

export interface IMessage {
  id: string;
  content: string;
  sender?: IUser | null;
  senderType: SenderType;
  senderName?: string;
  conversation: IConversation;
  updatedAt: Date;
  createdAt: Date;
  metadata: MessageMetadata;
}

export interface INotification {
  id: string;
  type: NotificationType;
  content: string;
  isRead: boolean;
  recipientId: string;
  recipient: IUser;
  conversation?: IConversation;
  conversationId: string;
  message?: IMessage;
  document?: IDocument;
  knowledgeBaseChunk?: IKnowledgeBaseChunk;
  organization?: IOrganization;
  site: ISite;
  createdAt: Date;
  updatedAt: Date;
}

export interface IConversationMetrics {
  id: string;
  site: ISite;
  date: string;
  totalConversations: number;
  avgDuration: number;
  aiResolvedRate: number;
  handoffRate: number;
  conversationGrowth: number;
  createdAt: Date;
  updatedAt: Date;
}
