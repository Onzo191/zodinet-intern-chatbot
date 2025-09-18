import { useState, useCallback } from 'react';

interface UseConversationFormReturn {
  visitorName: string;
  visitorEmail: string;
  initialMessage: string;
  isCreatingConversation: boolean;
  setVisitorName: (name: string) => void;
  setVisitorEmail: (email: string) => void;
  setInitialMessage: (message: string) => void;
  setIsCreatingConversation: (creating: boolean) => void;
  isFormValid: boolean;
  resetForm: (preserveEmail?: boolean) => void;
}

export function useConversationForm(): UseConversationFormReturn {
  const [visitorName, setVisitorName] = useState('');
  const [visitorEmail, setVisitorEmail] = useState('');
  const [initialMessage, setInitialMessage] = useState('');
  const [isCreatingConversation, setIsCreatingConversation] = useState(false);

  const isFormValid = Boolean(visitorName.trim() && visitorEmail.trim());

  const resetForm = useCallback((preserveEmail = false) => {
    setVisitorName('');
    if (!preserveEmail) {
      setVisitorEmail('');
    }
    setInitialMessage('');
    setIsCreatingConversation(false);
  }, []);

  return {
    visitorName,
    visitorEmail,
    initialMessage,
    isCreatingConversation,
    setVisitorName,
    setVisitorEmail,
    setInitialMessage,
    setIsCreatingConversation,
    isFormValid,
    resetForm,
  };
}
