import { useCallback, useState } from "react";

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
  // resetForm: () => void;
  resetForm: (preserveEmail?: boolean) => void;
}

export function useConversationForm(): UseConversationFormReturn {
  // Check preview mode immediately
  const previewMode =
    typeof window !== "undefined" &&
    window.location.pathname.includes("/sites/") &&
    window.location.pathname.includes("/preview");

  // Initialize with hardcoded preview data if in preview mode
  const [visitorName, setVisitorName] = useState(
    previewMode ? "🧪 Admin Preview Test" : ""
  );
  const [visitorEmail, setVisitorEmail] = useState(
    previewMode ? "admin.preview.test@company.com" : ""
  );
  const [initialMessage, setInitialMessage] = useState(
    previewMode ? "Hello! This is a preview test message." : ""
  );
  const [isCreatingConversation, setIsCreatingConversation] = useState(false);

  // In normal mode, validate all fields
  const isFormValid = previewMode
    ? Boolean(initialMessage.trim()) // Only validate message in preview
    : Boolean(
        visitorName.trim() && visitorEmail.trim() && initialMessage.trim()
      ); // Validate all in normal mode

  // const resetForm = useCallback(() => {
  const resetForm = useCallback((preserveEmail = false) => {
    setVisitorName("");
    // setVisitorEmail("");
    if (!preserveEmail) {
      setVisitorEmail("");
    }
    setInitialMessage("");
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
