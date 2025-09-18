// socket-events.constants.ts
export const SOCKET_EVENTS = {
  // Message events
  MESSAGE: {
    SEND: 'message:send',
    BOTSEND: 'message:botsend',
    RECEIVE: 'message:receive',
    BOTRECEIVE: 'message:botreceive',
    NEW: 'message:new',
    DELIVERED: 'message:delivered',
    GENERIC: 'message', // for the generic message handler
  },

  // ===== table events =====
  TABLE: {
    NEW: 'table:new',
    JOIN_ORG: 'table:join',
  },

  // Chat events
  CHAT: {
    SEND: 'chat:send',
    READ: 'chat:read',
    MESSAGE_REACT: 'message:react',
  },

  // Conversation events
  CONVERSATION: {
    NEW: 'conversation:new',
    CREATE: 'conversation:create',
    JOIN: 'conversation:join',
    LEAVE: 'conversation:leave',
    TAKE: 'conversation:take',
    JOINED: 'conversation:joined',
    DELIVERED: 'conversation:delivered',
    READ: 'conversation:read',
    ENDVISITOR: 'conversation:end:visitor',
    ENDAGENT: 'conversation:end:agent',
    ASSIGN: 'conversation:assign',
    ASSIGNED: 'conversation:assigned',
    UNASSIGNED: 'conversation:unassigned',
    REASSIGN: 'conversation:reassign',
    REASSIGNED: 'conversation:reassigned',
  },

  // User events
  USER: {
    LOGIN: 'user:login',
    LOGOUT: 'user:logout',
    CONNECT: 'user:connect',
    CONNECTED: 'user:connected',
    CONNECTING: 'user:connecting',
    DISCONNECT: 'user:disconnect',
    DISCONNECTED: 'user:disconnected',
    STATUS_CHANGED: 'user:status:changed',
  },

  // Typing events
  TYPING: {
    START: 'typing:start',
    STOP: 'typing:stop',
  },

  // Visitor events
  VISITOR: {
    COMEBACK: 'visitor:comeback',
  },

  // Chatbot events
  CHATBOT: {
    START_STREAMING: 'chatbot:stream:start',
    STREAMING: 'chatbot:streaming',
    STOP_STREAMING: 'chatbot:stream:end',
    START_THINKING: 'chatbot:thinking:start',
    STOP_THINKING: 'chatbot:thinking:stop',
  },

  DOCUMENT: {
    UPLOAD: {
      PENDING: 'document:upload:pending',
      PROCESSING: 'document:upload:processing',
      READY: 'document:upload:ready',
      FAILED: 'document:upload:failed',
    },
    EMBEDDING: {
      PENDING: 'document:embedding:pending',
      PROCESSING: 'document:embedding:processing',
      COMPLETED: 'document:embedding:completed',
      FAILED: 'document:embedding:failed',
    },
  },

  // Notification events
  NOTIFICATION: {
    NEW: 'notification:new',
    MARK_READ: 'notification:mark_read',
    JOIN: 'notification:join',
    LEAVE: 'notification:leave',
  },
  // Emoji events
  EMOJI: {
    REACT: 'emoji:react',
  },

  // Generic events
  GENERIC: {
    NEW_MESSAGE: 'new-message',
  },

  SITE: {
    UPDATE: 'site:update',
  },

  // =========  User status  ========= //
  USER_STATUS: {
    GET_ONLINE_USERS: 'user:status:get_online_users',
    CHANGE: 'user:status:change', // only use this to update user status hehe
    ONLINE: 'user:status:online',
    OFFLINE: 'user:status:offline',
    AWAY: 'user:status:away',
    BUSY: 'user:status:busy',
  },

  // =========  Crawler events  ========= //
  CRAWLER: {
    JOIN: 'crawler:join',
    LEAVE: 'crawler:leave',
    // status events
    PENDING: 'crawler:pending',
    PROCESSING: 'crawler:processing',
    COMPLETED: 'crawler:completed',
    FAILED: 'crawler:failed',
  },
} as const;

export const SOCKET_ROOM_PREFIX = {
  CRAWLER: 'crawler',
  ORGANIZATION: 'org',
} as const;

// Helper type to get all event names
export type SocketEventName =
  (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS][keyof (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS]];

// Individual event type exports for better type safety
export type MessageEvents =
  (typeof SOCKET_EVENTS.MESSAGE)[keyof typeof SOCKET_EVENTS.MESSAGE];
export type ConversationEvents =
  (typeof SOCKET_EVENTS.CONVERSATION)[keyof typeof SOCKET_EVENTS.CONVERSATION];
export type UserEvents =
  (typeof SOCKET_EVENTS.USER)[keyof typeof SOCKET_EVENTS.USER];
export type TypingEvents =
  (typeof SOCKET_EVENTS.TYPING)[keyof typeof SOCKET_EVENTS.TYPING];
export type ChatbotEvents =
  (typeof SOCKET_EVENTS.CHATBOT)[keyof typeof SOCKET_EVENTS.CHATBOT];
export type NotificationEvents =
  (typeof SOCKET_EVENTS.NOTIFICATION)[keyof typeof SOCKET_EVENTS.NOTIFICATION];
