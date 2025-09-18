// DTOs for API responses (simplified versions)
import { BusinessHours, ContactInfo } from "./entities";
import {
  ConversationHandoverStatus,
  ConversationStatus,
  DocumentStatus,
  EmbeddingStatus,
  UserRole,
} from "./enums";

export interface ISiteDTO {
  id: string;
  name: string;
  url: string;
  businessHours?: BusinessHours;
  contactInfo?: ContactInfo;
  description?: string;
  chatbotInstructions?: string;
  timezone: string;
  ownerId: string;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  skillTags?: string[];
  isOnBreak?: boolean;
  twoFactorEnabled?: boolean;
  avatar?: string;
  bio?: string;
  organizationId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrganizationDTO {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDocumentDTO {
  id: string;
  title: string;
  type: string;
  filePath: string;
  status: DocumentStatus;
  embeddingStatus: EmbeddingStatus;
  siteId: string;
  uploadedAt: Date;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IConversationDTO {
  id: string;
  visitorName: string;
  visitorEmail: string;
  status: ConversationStatus;
  handoverStatus: ConversationHandoverStatus;
  assignedAgentId?: string;
  unassignedAt?: Date;
  lastMessageAt?: Date;
  closedAt?: Date;
  archived: boolean;
  archivedAt?: Date;
  summary?: string;
  initialMessages: string;
  siteId: string;
  topicTags: string[];
  startedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export class IUpdateUserDTO {
  name?: string;
  email?: string;
  password?: string;
  oldPassword?: string;
  avatar?: string;
  bio?: string;
  organizationId?: string;
}
