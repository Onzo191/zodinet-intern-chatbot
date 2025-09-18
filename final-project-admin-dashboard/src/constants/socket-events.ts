// =====================================
// Socket events constants
// =====================================
export const SOCKET_EVENTS = {
  // ===== conversation events =====
  CONVERSATION: {
    NEW: "conversation:new",
    CREATE: "conversation:create",
    JOIN: "conversation:join",
    TAKE: "conversation:take",
    JOINED: "conversation:joined",
    LEAVE: "conversation:leave",
    DELIVERED: "conversation:delivered",
    READ: "conversation:read",
    ENDVISITOR: "conversation:end:visitor",
    ENDAGENT: "conversation:end:agent",
    ASSIGN: "conversation:assign",
    ASSIGNED: "conversation:assigned",
    UNASSIGNED: "conversation:unassigned",
    REASSIGN: "conversation:reassign",
    REASSIGNED: "conversation:reassigned",
  },

  // ===== table events =====
  TABLE: {
    NEW: "table:new",
    JOIN_ORG: "table:join",
  },

  // ===== message events =====
  MESSAGE: {
    SEND: "message:send",
    RECEIVE: "message:receive",
    BOTRECEIVE: "message:botreceive",
    NEW: "message:new",
  },

  // ===== typing events =====
  TYPING: {
    START: "typing:start",
    STOP: "typing:stop",
  },

  // ===== document events =====
  DOCUMENT: {
    UPLOAD: {
      PENDING: "document:upload:pending",
      PROCESSING: "document:upload:processing",
      READY: "document:upload:ready",
      FAILED: "document:upload:failed",
    },
    EMBEDDING: {
      PENDING: "document:embedding:pending",
      PROCESSING: "document:embedding:processing",
      COMPLETED: "document:embedding:completed",
      FAILED: "document:embedding:failed",
    },
  },

  // ===== notification events =====
  NOTIFICATION: {
    NEW: "notification:new",
    MARK_READ: "notification:mark_read",
    JOIN: "notification:join",
    LEAVE: "notification:leave",
  },

  // ===== chatbot events =====
  CHATBOT: {
    START_STREAMING: "chatbot:stream:start",
    STREAMING: "chatbot:streaming",
    STOP_STREAMING: "chatbot:stream:end",
    START_THINKING: "chatbot:thinking:start",
    STOP_THINKING: "chatbot:thinking:stop",
  },

  SITE: {
    UPDATE: "site:update",
  },

  // ===== crawler events =====
  CRAWLER: {
    JOIN: "crawler:join",
    LEAVE: "crawler:leave",
    PENDING: "crawler:pending",
    PROCESSING: "crawler:processing",
    COMPLETED: "crawler:completed",
    FAILED: "crawler:failed",
  },

  // ===== user status events =====
  USER_STATUS: {
    GET_ONLINE_USERS: "user:status:get_online_users",
    CHANGE: "user:status:change", // only use this to update user status hehe
    ONLINE: "user:status:online",
    OFFLINE: "user:status:offline",
    AWAY: "user:status:away",
    BUSY: "user:status:busy",
  },
} as const;

// =====================================
// Helper types for socket events
// =====================================
export type SocketEventName =
  (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS][keyof (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS]];

export type TypingEvents =
  (typeof SOCKET_EVENTS.TYPING)[keyof typeof SOCKET_EVENTS.TYPING];

export type NotificationEvents =
  (typeof SOCKET_EVENTS.NOTIFICATION)[keyof typeof SOCKET_EVENTS.NOTIFICATION];

export type DocumentEvents =
  (typeof SOCKET_EVENTS.DOCUMENT)[keyof typeof SOCKET_EVENTS.DOCUMENT];
export type ConversationEvents =
  (typeof SOCKET_EVENTS.CONVERSATION)[keyof typeof SOCKET_EVENTS.CONVERSATION];
