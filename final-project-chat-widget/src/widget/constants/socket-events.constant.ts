export const SOCKET_EVENTS = {
  MESSAGE: {
    SEND: 'message:send',
    RECEIVE: 'message:receive',
  },
  CONVERSATION: {
    NEW: 'conversation:new',
    JOIN: 'conversation:join',
    ENDVISITOR: 'conversation:end:visitor',
    ENDAGENT: 'conversation:end:agent',
    LEAVE: 'conversation:leave',
    UNASSIGNED: 'conversation:unassigned',
    ASSIGNED: 'conversation:assigned',
  },

  SITE: {
    UPDATE: 'site:update',
  },
  CHATBOT: {
    START_STREAMING: 'chatbot:stream:start',
    STREAMING: 'chatbot:streaming',
    STOP_STREAMING: 'chatbot:stream:end',
    START_THINKING: 'chatbot:thinking:start',
    STOP_THINKING: 'chatbot:thinking:stop',
  },
  CHAT: {
    SEND: 'chat:send',
    READ: 'chat:read',
    MESSAGE_REACT: 'message:react',
  },
};
