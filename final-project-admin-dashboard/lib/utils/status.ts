// Utility functions for status handling
import {
  ConversationHandoverStatus,
  ConversationStatus,
  DocumentStatus,
  EmbeddingStatus,
  STATUS_COLORS,
  STATUS_LABELS,
  UserRole,
} from "../../src/types";

// Get color for any status type
export const getStatusColor = (
  status:
    | UserRole
    | DocumentStatus
    | EmbeddingStatus
    | ConversationStatus
    | ConversationHandoverStatus,
  type: "user" | "document" | "embedding" | "conversation" | "handover"
): string => {
  const key = `${type}_${status}` as keyof typeof STATUS_COLORS;
  return STATUS_COLORS[key] || "default";
};

// Get label for any status type
export const getStatusLabel = (
  status:
    | UserRole
    | DocumentStatus
    | EmbeddingStatus
    | ConversationStatus
    | ConversationHandoverStatus,
  type: "user" | "document" | "embedding" | "conversation" | "handover"
): string => {
  const key = `${type}_${status}` as keyof typeof STATUS_LABELS;
  return STATUS_LABELS[key] || status;
};

// Convenience functions for specific types
export const getUserRoleColor = (role: UserRole): string =>
  getStatusColor(role, "user");
export const getUserRoleLabel = (role: UserRole): string =>
  getStatusLabel(role, "user");

export const getDocumentStatusColor = (status: DocumentStatus): string =>
  getStatusColor(status, "document");
export const getDocumentStatusLabel = (status: DocumentStatus): string =>
  getStatusLabel(status, "document");

export const getEmbeddingStatusColor = (status: EmbeddingStatus): string =>
  getStatusColor(status, "embedding");
export const getEmbeddingStatusLabel = (status: EmbeddingStatus): string =>
  getStatusLabel(status, "embedding");

export const getConversationStatusColor = (
  status: ConversationStatus
): string => getStatusColor(status, "conversation");
export const getConversationStatusLabel = (
  status: ConversationStatus
): string => getStatusLabel(status, "conversation");

export const getHandoverStatusColor = (
  status: ConversationHandoverStatus
): string => getStatusColor(status, "handover");
export const getHandoverStatusLabel = (
  status: ConversationHandoverStatus
): string => getStatusLabel(status, "handover");

// Check if user has admin privileges
export const isAdmin = (role: UserRole): boolean => {
  return role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN;
};

// Check if user can manage sites
export const canManageSites = (role: UserRole): boolean => {
  return [UserRole.SUPER_ADMIN, UserRole.ADMIN].includes(role);
};

// Check if user can manage users
export const canManageUsers = (role: UserRole): boolean => {
  return [UserRole.SUPER_ADMIN, UserRole.ADMIN].includes(role);
};

// Check if user can handle conversations
export const canHandleConversations = (role: UserRole): boolean => {
  return [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.AGENT].includes(role);
};

// Check if document is ready for use
export const isDocumentReady = (
  status: DocumentStatus,
  embeddingStatus: EmbeddingStatus
): boolean => {
  return (
    status === DocumentStatus.READY &&
    embeddingStatus === EmbeddingStatus.COMPLETED
  );
};

// Check if conversation is active
export const isConversationActive = (status: ConversationStatus): boolean => {
  return status === ConversationStatus.ACTIVE;
};

// Check if conversation needs agent assignment
export const needsAgentAssignment = (
  handoverStatus: ConversationHandoverStatus
): boolean => {
  return handoverStatus === ConversationHandoverStatus.UNASSIGNED;
};

// Format timezone for display
export const formatTimezone = (timezone: string | undefined): string => {
  if (!timezone) return "Not set";
  return timezone.replace(/_/g, " ");
};

// Format duration in seconds to human readable
export const formatDuration = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return remainingSeconds > 0
      ? `${minutes}m ${remainingSeconds}s`
      : `${minutes}m`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const remainingMinutes = Math.floor((seconds % 3600) / 60);
    return remainingMinutes > 0
      ? `${hours}h ${remainingMinutes}m`
      : `${hours}h`;
  }
};
