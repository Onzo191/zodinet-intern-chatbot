import { getConversation } from "@/services/chatbot-behavior/conversation";
import { useChatStore } from "@/store/chatbot-behavior/useChatStore";
import { useCallback, useEffect } from "react";

export const useConversation = (joinConversation: (id: string) => void) => {
  const { currentConversationId, setMessages, clearMessages } = useChatStore();

  const fetchAndJoinConversation = useCallback(
    async (conversationId: string) => {
      try {
        // Join the conversation via socket
        joinConversation(conversationId);

        // Fetch existing messages and inject into store
        const messages = (await getConversation(conversationId)) ?? [];
        if (messages.length === 0) {
          clearMessages();
          return;
        }
        setMessages(messages);
      } catch (error) {
        console.error("Failed to fetch conversation:", error);
        // Optionally handle error (show notification, etc.)
      }
    },
    [setMessages]
  );

  useEffect(() => {
    if (currentConversationId && currentConversationId !== "") {
      fetchAndJoinConversation(currentConversationId);
    } else {
      // Clear messages when no conversation is selected
      clearMessages();
    }
  }, [currentConversationId]);

  return {
    fetchAndJoinConversation,
  };
};
