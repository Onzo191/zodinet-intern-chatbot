import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Message } from '../types/chat.types';
import {
  ConversationStatus,
  HandoverStatus,
} from '../types/conversation-status.type';

// BroadcastChannel for cross-tab communication
const CHAT_CHANNEL_NAME = 'chat-widget-sync';
let chatChannel: BroadcastChannel | null = null;

// Initialize BroadcastChannel if supported
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  chatChannel = new BroadcastChannel(CHAT_CHANNEL_NAME);
}

// Type for sync events
interface SyncEvent {
  type: 'STATE_UPDATE';
  payload: Partial<ChatState>;
}

// Helper function to broadcast state changes to other tabs
const broadcastStateChange = (state: Partial<ChatState>) => {
  if (chatChannel) {
    const syncEvent: SyncEvent = {
      type: 'STATE_UPDATE',
      payload: {
        messages: state.messages,
        currentConversationId: state.currentConversationId,
        status: state.status,
        handoverStatus: state.handoverStatus,
        isPostConversation: state.isPostConversation,
      },
    };
    chatChannel.postMessage(syncEvent);
  }
};

interface ChatState {
  messages: Message[];
  currentConversationId: string;
  isLoading: boolean;
  status: ConversationStatus;
  handoverStatus: HandoverStatus | null;
  isChatbotThinking: boolean;
  isChatbotStreaming: boolean;
  isOtherTyping: boolean;
  streamingMessage: string;
  isPostConversation: boolean;

  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  setLoading: (loading: boolean) => void;
  setChatbotThinkingStatus: (status: boolean) => void;
  setChatbotStreamingStatus: (status: boolean) => void;
  setOtherTypingStatus: (status: boolean) => void;
  addChunkToStreamingMessage: (chunk: string) => void;
  clearStreamingMessage: () => void;
  clearMessages: () => void;
  setCurrentConversationId: (id: string) => void;
  resetConversation: () => void;
  setStatus: (status: ConversationStatus) => void;
  setHandoverStatus: (status: HandoverStatus) => void;
  setIsPostConversation: (isPostConversation: boolean) => void;
  syncFromOtherTab: (state: Partial<ChatState>) => void;
  setMessageReaction: (
    messageId: string,
    status: 'like' | 'dislike' | 'unlike' | 'undislike',
  ) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      currentConversationId: '',
      isLoading: false,
      status: ConversationStatus.ACTIVE,
      handoverStatus: null,
      isChatbotThinking: false,
      isChatbotStreaming: false,
      isOtherTyping: false,
      streamingMessage: '',
      isPostConversation: false,

      addMessage: (message: Message) => {
        set((state) => {
          // Prevent duplicates by id
          const exists = state.messages.some((m) => m.id === message.id);
          if (
            exists ||
            !(
              state.status === ConversationStatus.ACTIVE ||
              state.status === ConversationStatus.WAITING
            )
          ) {
            return {};
          }
          const newState = {
            messages: [...state.messages, message],
          };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      setMessages: (messages: Message[]) => {
        set((state) => {
          // Merge and deduplicate by id (latest wins)
          const all = [...messages, ...state.messages];
          const deduped = Array.from(
            new Map(all.map((m) => [m.id, m])).values(),
          );
          const newState = { messages: deduped };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setChatbotThinkingStatus: (status: boolean) => {
        set({ isChatbotThinking: status });
      },

      setChatbotStreamingStatus: (status: boolean) => {
        set({ isChatbotStreaming: status });
      },

      setOtherTypingStatus: (status: boolean) => {
        set({ isOtherTyping: status });
      },

      addChunkToStreamingMessage: (chunk: string) => {
        set((state) => ({ streamingMessage: state.streamingMessage + chunk }));
      },

      clearStreamingMessage: () => {
        set({ streamingMessage: '' });
      },

      clearMessages: () => {
        set((state) => {
          const newState = { messages: [] };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      setCurrentConversationId: (id: string) => {
        set((state) => {
          const newState = { currentConversationId: id };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      resetConversation: () => {
        const newState = {
          currentConversationId: '',
          messages: [],
          status: ConversationStatus.ACTIVE,
        };
        set(newState);
        localStorage.removeItem('chat-widget-storage');
        broadcastStateChange(newState);
      },

      setStatus: (status: ConversationStatus) => {
        set((state) => {
          const newState = { status };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      setHandoverStatus: (status: HandoverStatus) => {
        set((state) => {
          const newState = { handoverStatus: status };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      setIsPostConversation: (isPostConversation: boolean) => {
        set((state) => {
          const newState = { isPostConversation };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      syncFromOtherTab: (syncState: Partial<ChatState>) => {
        set((state) => ({
          ...state,
          messages: syncState.messages ?? state.messages,
          currentConversationId:
            syncState.currentConversationId ?? state.currentConversationId,
          status: syncState.status ?? state.status,
          handoverStatus: syncState.handoverStatus ?? state.handoverStatus,
          isPostConversation:
            syncState.isPostConversation ?? state.isPostConversation,
        }));
      },
      setMessageReaction: (messageId, status) => {
        set((state) => {
          const updatedMessages = state.messages.map((msg) => {
            if (msg.id !== messageId) return msg;

            // Clone metadata to avoid mutation
            const metadata = { ...msg.metadata };

            if (!metadata.reaction) {
              metadata.reaction = { like: false, dislike: false };
            }

            if (status === 'like') {
              metadata.reaction.like = true;
              metadata.reaction.dislike = false;
            } else if (status === 'dislike') {
              metadata.reaction.like = false;
              metadata.reaction.dislike = true;
            } else if (status === 'unlike') {
              metadata.reaction.like = false;
            } else if (status === 'undislike') {
              metadata.reaction.dislike = false;
            }

            return { ...msg, metadata };
          });

          const newState = { messages: updatedMessages };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },
    }),
    {
      name: 'chat-widget-storage',
    },
  ),
);

// Set up cross-tab synchronization
if (typeof window !== 'undefined') {
  // Listen for BroadcastChannel messages
  if (chatChannel) {
    chatChannel.addEventListener(
      'message',
      (event: MessageEvent<SyncEvent>) => {
        if (event.data.type === 'STATE_UPDATE') {
          useChatStore.getState().syncFromOtherTab(event.data.payload);
        }
      },
    );
  }

  // Listen for localStorage changes (fallback for older browsers)
  window.addEventListener('storage', (event) => {
    if (event.key === 'chat-widget-storage' && event.newValue) {
      try {
        const parsedData = JSON.parse(event.newValue);
        if (parsedData.state) {
          useChatStore.getState().syncFromOtherTab(parsedData.state);
        }
      } catch (error) {
        console.warn('Failed to parse storage event data:', error);
      }
    }
  });
}
