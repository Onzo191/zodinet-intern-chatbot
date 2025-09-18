import { ConversationHandoverStatus, ConversationStatus } from "@/types";
import { Message } from "@/types/chatbot-behavior/chat.types";
import { create } from "zustand";
import { persist } from "zustand/middleware";

// BroadcastChannel for cross-tab communication
const CHAT_CHANNEL_NAME = "chat-widget-sync";
let chatChannel: BroadcastChannel | null = null;

// Initialize BroadcastChannel if supported
if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  chatChannel = new BroadcastChannel(CHAT_CHANNEL_NAME);
}

// Type for sync events
interface SyncEvent {
  type: "STATE_UPDATE";
  payload: Partial<ChatState>;
}

// Helper function to broadcast state changes to other tabs
const broadcastStateChange = (state: Partial<ChatState>) => {
  if (chatChannel) {
    const syncEvent: SyncEvent = {
      type: "STATE_UPDATE",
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
  handoverStatus: ConversationHandoverStatus | null;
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
  setHandoverStatus: (status: ConversationHandoverStatus) => void;
  setIsPostConversation: (isPostConversation: boolean) => void;
  syncFromOtherTab: (state: Partial<ChatState>) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    set => ({
      messages: [],
      currentConversationId: "",
      isLoading: false,
      status: ConversationStatus.ACTIVE,
      handoverStatus: null,
      isChatbotThinking: false,
      isChatbotStreaming: false,
      isOtherTyping: false,
      streamingMessage: "",
      isPostConversation: false,

      addMessage: (message: Message) => {
        set(state => {
          if (
            state.status !== ConversationStatus.ACTIVE &&
            state.status !== ConversationStatus.WAITING
          ) {
            return state; // không thêm message nếu status không phù hợp
          }

          const newState = {
            ...state, // 👈 merge toàn bộ state cũ
            messages: [...state.messages, message],
          };

          broadcastStateChange(newState);
          return newState;
        });
      },

      setMessages: (messages: Message[]) => {
        set(state => {
          const newState = { ...state, messages };
          broadcastStateChange(newState);
          return newState;
        });
      },

      clearMessages: () => {
        set(state => {
          const newState = { ...state, messages: [] };
          broadcastStateChange(newState);
          return newState;
        });
      },

      resetConversation: () => {
        set(state => {
          const newState = {
            ...state,
            currentConversationId: "",
            messages: [],
            status: ConversationStatus.ACTIVE,
          };
          localStorage.removeItem("chat-widget-storage");
          broadcastStateChange(newState);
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
        set(state => ({ streamingMessage: state.streamingMessage + chunk }));
      },

      clearStreamingMessage: () => {
        set({ streamingMessage: "" });
      },

      setCurrentConversationId: (id: string) => {
        set(state => {
          const newState = { currentConversationId: id };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      setStatus: (status: ConversationStatus) => {
        set(state => {
          const newState = { status };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      setHandoverStatus: (status: ConversationHandoverStatus) => {
        set(state => {
          const newState = { handoverStatus: status };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      setIsPostConversation: (isPostConversation: boolean) => {
        set(state => {
          const newState = { isPostConversation };
          broadcastStateChange({ ...state, ...newState });
          return newState;
        });
      },

      syncFromOtherTab: (syncState: Partial<ChatState>) => {
        set(state => ({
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
    }),
    {
      name: "chat-widget-storage",
    }
  )
);

// Set up cross-tab synchronization
if (typeof window !== "undefined") {
  // Listen for BroadcastChannel messages
  if (chatChannel) {
    chatChannel.addEventListener(
      "message",
      (event: MessageEvent<SyncEvent>) => {
        if (event.data.type === "STATE_UPDATE") {
          useChatStore().syncFromOtherTab(event.data.payload);
        }
      }
    );
  }

  // Listen for localStorage changes (fallback for older browsers)
  window.addEventListener("storage", event => {
    if (event.key === "chat-widget-storage" && event.newValue) {
      try {
        const parsedData = JSON.parse(event.newValue);
        if (parsedData.state) {
          useChatStore().syncFromOtherTab(parsedData.state);
        }
      } catch (error) {
        console.warn("Failed to parse storage event data:", error);
      }
    }
  });
}
