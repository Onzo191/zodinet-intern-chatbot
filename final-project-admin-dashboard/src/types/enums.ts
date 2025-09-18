export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  ADMIN = "ADMIN",
  AGENT = "AGENT",
  EMPLOYEE = "EMPLOYEE",
  CUSTOMER = "CUSTOMER",
}

export enum DocumentStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  READY = "READY",
  FAILED = "FAILED",
}

export enum EmbeddingStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export enum ConversationStatus {
  ACTIVE = "ACTIVE",
  CLOSEDBYAGENT = "CLOSED BY AGENT",
  CLOSEDBYVISITOR = "CLOSED BY VISITOR",
  ARCHIVED = "ARCHIVED",
  WAITING = "WAITING",
}

export enum ConversationHandoverStatus {
  AGENT = "AGENT",
  BOT = "BOT",
  UNASSIGNED = "UNASSIGNED",
  ASSIGNED = "ASSIGNED",
}

export enum KnowledgeBaseStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  READY = "READY",
  FAILED = "FAILED",
}

export enum NotificationType {
  MESSAGE = "MESSAGE",
  CONVERSATION = "CONVERSATION",
  DOCUMENT = "DOCUMENT",
  KNOWLEDGE_BASE = "KNOWLEDGE_BASE",
  SYSTEM = "SYSTEM",
}

export enum AgentAvailabilityStatus {
  ONLINE = "ONLINE",
  BUSY = "BUSY",
  AWAY = "AWAY",
  OFFLINE = "OFFLINE",
}

export enum SenderType {
  BOT = "BOT",
  AGENT = "AGENT",
  VISITOR = "VISITOR",
}

export enum ChatbotColor {
  DEFAULT = "default",
  RED = "red",
  GREEN = "green",
  BLUE = "blue",
}

export enum ChatbotPosition {
  DEFAULT = "default",
  BOTTOM_LEFT = "bottom-left",
  BOTTOM_RIGHT = "bottom-right",
}
