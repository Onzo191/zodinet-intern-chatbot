// Constants and enums for the application

import {
  ConversationHandoverStatus,
  ConversationStatus,
  DocumentStatus,
  EmbeddingStatus,
  UserRole,
} from "./enums";
import { RoleOption, SelectOption, TimezoneOption } from "./forms";

// Timezone options
export const TIMEZONE_OPTIONS: TimezoneOption[] = [
  { label: "Asia/Ho Chi Minh", value: "Asia/Ho_Chi_Minh" },
  { label: "America/New York", value: "America/New_York" },
  { label: "Europe/London", value: "Europe/London" },
  { label: "Asia/Tokyo", value: "Asia/Tokyo" },
  { label: "Australia/Sydney", value: "Australia/Sydney" },
  { label: "UTC", value: "UTC" },
  { label: "America/Los Angeles", value: "America/Los_Angeles" },
  { label: "Europe/Paris", value: "Europe/Paris" },
  { label: "Asia/Shanghai", value: "Asia/Shanghai" },
  { label: "Asia/Dubai", value: "Asia/Dubai" },
];

// User role options
export const USER_ROLE_OPTIONS: RoleOption[] = [
  { label: "Super Admin", value: UserRole.SUPER_ADMIN },
  { label: "Admin", value: UserRole.ADMIN },
  { label: "Agent", value: UserRole.AGENT },
  { label: "Employee", value: UserRole.EMPLOYEE },
  { label: "Customer", value: UserRole.CUSTOMER },
];

// Document status options
export const DOCUMENT_STATUS_OPTIONS: SelectOption[] = [
  { label: "Pending", value: DocumentStatus.PENDING },
  { label: "Processing", value: DocumentStatus.PROCESSING },
  { label: "Ready", value: DocumentStatus.READY },
  { label: "Failed", value: DocumentStatus.FAILED },
];

// Embedding status options
export const EMBEDDING_STATUS_OPTIONS: SelectOption[] = [
  { label: "Pending", value: EmbeddingStatus.PENDING },
  { label: "Processing", value: EmbeddingStatus.PROCESSING },
  { label: "Completed", value: EmbeddingStatus.COMPLETED },
  { label: "Failed", value: EmbeddingStatus.FAILED },
];

// Conversation status options
export const CONVERSATION_STATUS_OPTIONS: SelectOption[] = [
  { label: "Active", value: ConversationStatus.ACTIVE },
  { label: "Closed By Agent", value: ConversationStatus.CLOSEDBYAGENT },
  { label: "Closed By Visitor", value: ConversationStatus.CLOSEDBYAGENT },
  { label: "Archived", value: ConversationStatus.ARCHIVED },
];

// Conversation handover status options
export const CONVERSATION_HANDOVER_STATUS_OPTIONS: SelectOption[] = [
  { label: "Bot", value: ConversationHandoverStatus.BOT },
  { label: "Unassigned", value: ConversationHandoverStatus.UNASSIGNED },
  { label: "Assigned", value: ConversationHandoverStatus.ASSIGNED },
];

// Document type options (you may want to adjust these based on your needs)
export const DOCUMENT_TYPE_OPTIONS: SelectOption[] = [
  { label: "PDF", value: "pdf" },
  { label: "Word Document", value: "docx" },
  { label: "Text File", value: "txt" },
  { label: "Markdown", value: "md" },
  { label: "HTML", value: "html" },
  { label: "CSV", value: "csv" },
  { label: "JSON", value: "json" },
];

// Organization type options (if needed in future)
export const ORGANIZATION_TYPE_OPTIONS: SelectOption[] = [
  { label: "Company", value: "COMPANY" },
  { label: "Non Profit", value: "NON_PROFIT" },
  { label: "Government", value: "GOVERNMENT" },
];

// Status colors for UI
export const STATUS_COLORS = {
  // User roles
  [`user_${UserRole.SUPER_ADMIN}`]: "red",
  [`user_${UserRole.ADMIN}`]: "orange",
  [`user_${UserRole.AGENT}`]: "blue",
  [`user_${UserRole.EMPLOYEE}`]: "green",
  [`user_${UserRole.CUSTOMER}`]: "purple",

  // Document statuses
  [`document_${DocumentStatus.PENDING}`]: "default",
  [`document_${DocumentStatus.PROCESSING}`]: "processing",
  [`document_${DocumentStatus.READY}`]: "success",
  [`document_${DocumentStatus.FAILED}`]: "error",

  // Embedding statuses
  [`embedding_${EmbeddingStatus.PENDING}`]: "default",
  [`embedding_${EmbeddingStatus.PROCESSING}`]: "processing",
  [`embedding_${EmbeddingStatus.COMPLETED}`]: "success",
  [`embedding_${EmbeddingStatus.FAILED}`]: "error",

  // Conversation statuses
  [`conversation_${ConversationStatus.ACTIVE}`]: "success",
  [`conversation_${ConversationStatus.CLOSEDBYAGENT}`]: "default",
  [`conversation_${ConversationStatus.CLOSEDBYVISITOR}`]: "default",
  [`conversation_${ConversationStatus.ARCHIVED}`]: "warning",

  // Conversation handover statuses
  [`handover_${ConversationHandoverStatus.BOT}`]: "blue",
  [`handover_${ConversationHandoverStatus.UNASSIGNED}`]: "orange",
  [`handover_${ConversationHandoverStatus.ASSIGNED}`]: "green",
} as const;

// Status labels for display
export const STATUS_LABELS = {
  // User roles
  [`user_${UserRole.SUPER_ADMIN}`]: "Super Admin",
  [`user_${UserRole.ADMIN}`]: "Admin",
  [`user_${UserRole.AGENT}`]: "Agent",
  [`user_${UserRole.EMPLOYEE}`]: "Employee",
  [`user_${UserRole.CUSTOMER}`]: "Customer",

  // Document statuses
  [`document_${DocumentStatus.PENDING}`]: "Pending",
  [`document_${DocumentStatus.PROCESSING}`]: "Processing",
  [`document_${DocumentStatus.READY}`]: "Ready",
  [`document_${DocumentStatus.FAILED}`]: "Failed",

  // Embedding statuses
  [`embedding_${EmbeddingStatus.PENDING}`]: "Pending",
  [`embedding_${EmbeddingStatus.PROCESSING}`]: "Processing",
  [`embedding_${EmbeddingStatus.COMPLETED}`]: "Completed",
  [`embedding_${EmbeddingStatus.FAILED}`]: "Failed",

  // Conversation statuses
  [`conversation_${ConversationStatus.ACTIVE}`]: "Active",
  [`conversation_${ConversationStatus.CLOSEDBYAGENT}`]: "Closed By Agent",
  [`conversation_${ConversationStatus.CLOSEDBYVISITOR}`]: "Closed By Visitor",
  [`conversation_${ConversationStatus.ARCHIVED}`]: "Archived",

  // Conversation handover statuses
  [`handover_${ConversationHandoverStatus.BOT}`]: "Bot",
  [`handover_${ConversationHandoverStatus.UNASSIGNED}`]: "Unassigned",
  [`handover_${ConversationHandoverStatus.ASSIGNED}`]: "Assigned",
} as const;

// Default pagination settings
export const PAGINATION_DEFAULTS = {
  pageSize: 10,
  current: 1,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number, range: [number, number]) =>
    `${range[0]}-${range[1]} of ${total} items`,
} as const;

// Table column widths
export const COLUMN_WIDTHS = {
  id: 100,
  name: 200,
  email: 250,
  url: 300,
  role: 120,
  status: 100,
  timezone: 150,
  actions: 150,
  createdAt: 180,
  updatedAt: 180,
} as const;
