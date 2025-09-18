import { useEffect, useCallback } from 'react';
import { useChatStore } from '../stores/useChatStore';
import {
  getConversation,
  getConversationStatus,
} from '../services/conversation';

export const useConversation = (joinConversation: (id: string) => void) => {
  const {
    currentConversationId,
    setMessages,
    clearMessages,
    resetConversation,
  } = useChatStore();

  const fetchAndJoinConversation = useCallback(
    async (conversationId: string) => {
      try {
        const status = await getConversationStatus(conversationId);
        console.log('status:::', status);
        if (status !== 'ACTIVE' && status !== 'WAITING') {
          resetConversation();
          return;
        }
        // Join the conversation via socket
        joinConversation(conversationId);

        // Fetch existing messages and inject into store
        const messages = await getConversation(conversationId);
        if (messages.length === 0) {
          clearMessages();
          return;
        }

        setMessages(messages);
      } catch (error) {
        console.error('Failed to fetch conversation:', error);
        // Optionally handle error (show notification, etc.)
      }
    },
    [joinConversation, setMessages],
  );

  useEffect(() => {
    if (currentConversationId && currentConversationId !== '') {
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
