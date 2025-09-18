import { create } from "zustand";
import { persist, subscribeWithSelector } from "zustand/middleware";

interface ChatStore {
  messages: Record<string, any[]>; // roomId -> messages
  typingUsers: Record<string, string[]>; // roomId -> userIds
  onlineUsers: string[];
  currentRoom: string | null;

  // Actions
  addMessage: (roomId: string, message: any) => void;
  setMessages: (roomId: string, messages: any[]) => void;
  setTypingUsers: (roomId: string, users: string[]) => void;
  setOnlineUsers: (users: string[]) => void;
  setCurrentRoom: (roomId: string | null) => void;
  clearRoom: (roomId: string) => void;
}

export const useChatStore = create<ChatStore>()(
  subscribeWithSelector(
    persist(
      set => ({
        messages: {},
        typingUsers: {},
        onlineUsers: [],
        currentRoom: null,

        addMessage: (roomId, message) =>
          set(state => {
            const existingMessages = state.messages[roomId] || [];

            // For initial messages, check if there's already an initial message from bot
            if (message.id.startsWith("initial-")) {
              const hasInitialMessage = existingMessages.some(
                msg =>
                  msg.senderId === "bot" && msg.content.includes("Hi there!")
              );

              if (hasInitialMessage) {
                return state; // Don't add duplicate initial message
              }
            }

            // For other messages, check by ID
            const messageExists = existingMessages.some(
              msg => msg.id === message.id
            );
            if (messageExists) {
              return state;
            }

            return {
              messages: {
                ...state.messages,
                [roomId]: [...existingMessages, message],
              },
            };
          }),

        setMessages: (roomId, messages) =>
          set(state => ({
            messages: {
              ...state.messages,
              [roomId]: messages,
            },
          })),

        setTypingUsers: (roomId, users) =>
          set(state => ({
            typingUsers: {
              ...state.typingUsers,
              [roomId]: users,
            },
          })),

        setOnlineUsers: users => set({ onlineUsers: users }),

        setCurrentRoom: roomId => set({ currentRoom: roomId }),

        clearRoom: roomId =>
          set(state => {
            const newMessages = { ...state.messages };
            const newTypingUsers = { ...state.typingUsers };
            delete newMessages[roomId];
            delete newTypingUsers[roomId];

            return {
              messages: newMessages,
              typingUsers: newTypingUsers,
            };
          }),
      }),
      {
        name: "chat-store",
        partialize: state => ({
          messages: state.messages,
          typingUsers: state.typingUsers,
          onlineUsers: state.onlineUsers,
          currentRoom: state.currentRoom,
        }),
      }
    )
  )
);
