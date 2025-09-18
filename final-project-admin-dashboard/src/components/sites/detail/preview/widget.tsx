import { FormEvent, useContext, useEffect, useState } from "react";

import { ChatHeader } from "./ChatHeader";
import { ChatInput } from "./ChatInput";
import { ConfirmationModal } from "./ConfirmationModal";
import { ConversationForm } from "./ConversationForm";
import { InactivityEndModal } from "./InactivityEndModal";
import { MessageList } from "./MessageList";
import { PostConversationForm } from "./PostConversationForm";
import { WaitingForSupportIndicator } from "./WaitingForSupportIndicator";
import { WidgetLauncher } from "./WidgetLauncher";

import { WidgetContext } from "@/contexts/chatbot-behavior/context";
import { useConversation } from "@/hooks/socket/chatbot-behavior/useConversation";
import { useConversationForm } from "@/hooks/socket/chatbot-behavior/useConversationForm";
import { useSpeechRecognitionEnhanced } from "@/hooks/socket/chatbot-behavior/useSpeechRecognitionEnhanced";
import { useSpeechSynthesis } from "@/hooks/socket/chatbot-behavior/useSpeechSynthesis";
import { useWidgetState } from "@/hooks/socket/chatbot-behavior/useWidgetState";
import {
  sendTranscriptReceiveInformation,
  uploadImagesToS3,
} from "@/services/chatbot-behavior/conversation";
import { handleCreateConversation } from "@/services/chatbot-behavior/conversationHandler";
import { useActiveStateStore } from "@/store/chatbot-behavior/useActiveStateStore";
import { useChatStore } from "@/store/chatbot-behavior/useChatStore";
import { ConversationHandoverStatus, SenderType } from "@/types";
import { SendMessageDto } from "@/types/chatbot-behavior/dto.types";

export function Widget() {
  const { isOpen, setIsOpen, clientKey, socketApi } = useContext(WidgetContext);
  const {
    sendMessage,
    joinConversation,
    endConversation,
    leaveConversationRoom,
    createConversationSocket,
  } = socketApi;

  const {
    messages,
    handoverStatus,
    setHandoverStatus,
    currentConversationId,
    setCurrentConversationId,
    isLoading,
    resetConversation,
    isChatbotStreaming,
    isPostConversation,
    setIsPostConversation,
  } = useChatStore();

  const {
    showInactivityModal,
    countdownSeconds,
    setLastActive,
    setInactivityTimeout,
    stopInactivityCountdown,
    resetInactivity,
  } = useActiveStateStore();

  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [showPostConversation, setShowPostConversation] = useState(false);
  const [showEndConfirmation, setShowEndConfirmation] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const INACTIVITY_MINUTES = 1;

  const { isSpeaking, speakingMessageId, speakMessage, stopSpeaking } =
    useSpeechSynthesis();

  useConversation(joinConversation);

  const {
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
  } = useConversationForm();

  const {
    showDropdown,
    setShowDropdown,
    inputValue,
    setInputValue,
    widgetRef,
    messagesEndRef,
    scrollToBottom,
  } = useWidgetState();

  const { listening, browserSupportsSpeechRecognition, toggleListening } =
    useSpeechRecognitionEnhanced(setInputValue);

  useEffect(() => {
    setInactivityTimeout(INACTIVITY_MINUTES * 60 * 1000);
  }, [setInactivityTimeout]);

  useEffect(() => {
    if (currentConversationId && !showPostConversation) {
      setLastActive();
    }
  }, [messages, currentConversationId, showPostConversation, setLastActive]);

  useEffect(() => {
    if (!isOpen || showPostConversation || !currentConversationId) {
      resetInactivity();
    }
  }, [isOpen, showPostConversation, currentConversationId, resetInactivity]);

  useEffect(() => {
    if (
      inputValue.length > 0 &&
      currentConversationId &&
      !showPostConversation
    ) {
      setLastActive();
    }
  }, [inputValue, currentConversationId, showPostConversation, setLastActive]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!showDropdown) return;

      const target = event.target as Element;

      const menuButton = document.querySelector(".widget-menu-button");
      if (menuButton && menuButton.contains(target)) {
        return;
      }

      const dropdown = document.querySelector(".widget-dropdown");
      if (dropdown && dropdown.contains(target)) {
        return;
      }

      setShowDropdown(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDropdown, setShowDropdown]);

  const isUserNearBottom = () => {
    if (!messagesEndRef.current) return true;
    const container = messagesEndRef.current.parentElement;
    if (!container) return true;
    const threshold = 120; // px from bottom
    return (
      container.scrollHeight - container.scrollTop - container.clientHeight <
      threshold
    );
  };

  const smoothScrollToBottom = () => {
    if (!messagesEndRef.current) return;
    const container = messagesEndRef.current.parentElement;
    if (!container) return;
    const target = container.scrollHeight - container.clientHeight;
    const start = container.scrollTop;
    const distance = target - start;
    const duration = 300; // ms
    let startTime: number;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      container.scrollTop = start + distance * progress;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  useEffect(() => {
    setInactivityTimeout(INACTIVITY_MINUTES * 60 * 1000);
  }, [setInactivityTimeout]);

  useEffect(() => {
    if (currentConversationId && !showPostConversation) {
      setLastActive();
    }
  }, [messages, currentConversationId, showPostConversation, setLastActive]);

  useEffect(() => {
    if (!isOpen || showPostConversation || !currentConversationId) {
      resetInactivity();
    }
  }, [isOpen, showPostConversation, currentConversationId, resetInactivity]);

  useEffect(() => {
    if (
      inputValue.length > 0 &&
      currentConversationId &&
      !showPostConversation
    ) {
      setLastActive();
    }
  }, [inputValue, currentConversationId, showPostConversation, setLastActive]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (!isChatbotStreaming && isUserNearBottom()) {
      smoothScrollToBottom();
    }
  }, [messages, isChatbotStreaming]);

  useEffect(() => {
    if (
      messages &&
      messages.length > 0 &&
      !isChatbotStreaming &&
      isUserNearBottom()
    ) {
      const timer = setTimeout(() => {
        smoothScrollToBottom();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [inputValue, messages.length, isChatbotStreaming]);

  useEffect(() => {
    if (isOpen && currentConversationId && messages && messages.length > 0) {
      setTimeout(() => {
        smoothScrollToBottom();
      }, 100);
    }
  }, [isOpen, currentConversationId]);

  useEffect(() => {
    if (!isOpen && isSpeaking) {
      stopSpeaking();
    }
  }, [isOpen, isSpeaking, stopSpeaking]);

  useEffect(() => {
    if (messages.length === 0) {
      setUploadedImage(null);
    }
  }, [messages.length]);

  const handleConfirmInactivityEnd = () => {
    stopInactivityCountdown();
    setShowPostConversation(true);
    handleConfirmEndConversation();
  };

  const handleCancelInactivityEnd = () => {
    stopInactivityCountdown();
    setLastActive();
  };

  const handleCreateConversationClick = async () => {
    setIsCreatingConversation(true);

    try {
      let newConversationId = "";
      await handleCreateConversation({
        clientKey,
        visitorName,
        visitorEmail,
        initialMessage,
        onConversationCreated: setCurrentConversationId,
        onMessageSend: sendMessage,
        onJoinConversation: joinConversation,
        onCreateConversationSocket: createConversationSocket,
      });

      setHandoverStatus(ConversationHandoverStatus.BOT);
      setIsCreatingConversation(false);
      // setVisitorName("");
      // setVisitorEmail("");
      // setInitialMessage("");
      resetForm(true);
    } catch (error) {
      console.error(error);
      setIsCreatingConversation(false);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to create conversation. Please try again."
      );
    }
  };

  // Handle closing the widget
  const closeWidget = () => {
    setIsOpen(false);
    // Clear uploaded image when closing widget
    setUploadedImage(null);

    if (isPostConversation) {
      handleCleaningUpConversation();
    }
  };

  // Handle sending a message
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    console.log("Submitting message:", { inputValue });

    if ((!inputValue.trim() && !uploadedImage) || isLoading || isSending)
      return;

    setIsSending(true);
    let imageData = null;
    setLastActive(); // Mark user as active when sending message

    // Upload image to S3 if present
    if (uploadedImage) {
      try {
        const uploadResponse = await uploadImagesToS3([uploadedImage]);
        console.log(uploadResponse);
        if (uploadResponse.success && uploadResponse.data.length > 0) {
          imageData = uploadResponse.data[0]; // Get the first uploaded image data
        }
      } catch (error) {
        console.error("Failed to upload image:", error);
        alert("Failed to upload image. Please try again.");
        setIsSending(false);
        return; // Don't send message if image upload fails
      }
    }

    // Create user message with S3 image data
    const userMessage: SendMessageDto = {
      content: inputValue.trim(),
      conversationId: currentConversationId,
      senderType: SenderType.VISITOR,
      ...(imageData && {
        metadata: {
          image: imageData,
        },
      }),
    };

    // Clear input and image
    setInputValue("");
    setUploadedImage(null);

    // Send message via socket
    sendMessage(userMessage);
    setIsSending(false);
  };

  const handleEndConversation = () => {
    if (!currentConversationId || isPostConversation) {
      return;
    }

    if (messages.length === 0) {
      setIsPostConversation(true);
      handleCleaningUpConversation();
      return;
    }

    setShowDropdown(false);
    setShowEndConfirmation(true);
  };

  const handleClearChat = () => {
    if (!currentConversationId) return;

    setIsPostConversation(true);
    handleCleaningUpConversation();
  };

  const handleConfirmEndConversation = () => {
    setShowEndConfirmation(false);
    endConversation(currentConversationId);
    setIsPostConversation(true);
  };

  const handleCancelEndConversation = () => {
    setShowEndConfirmation(false);
  };

  // Handle image upload
  const handleImageUpload = (file: File | null) => {
    setUploadedImage(file);
  };

  // Handle post-conversation form submission
  const handlePostConversationFormSubmit = async (email: string) => {
    await sendTranscriptReceiveInformation(email, currentConversationId);
    handleCleaningUpConversation();
  };

  // Clean up conversation state
  const handleCleaningUpConversation = () => {
    leaveConversationRoom(currentConversationId);
    resetConversation();
    setIsPostConversation(false);
    resetForm();
    // setIsPostConversation(false);
  };

  const handleSkipPostConversation = () => {
    handleCleaningUpConversation();
    setIsPostConversation(false);
    resetForm(true);
  };

  // ==================== RENDER LOGIC ====================
  // Widget is closed - show launcher
  if (!isOpen) {
    return (
      <WidgetLauncher
        onToggle={() => setIsOpen(!isOpen)}
        isOpen={isOpen}
        messages={messages}
      />
    );
  }

  // Show post-conversation form
  if (isPostConversation) {
    return (
      <div className="widget-container" ref={widgetRef}>
        <PostConversationForm
          onTranscriptRequest={handlePostConversationFormSubmit}
          onClose={closeWidget}
          // onSkip={handleCleaningUpConversation}
          onSkip={handleSkipPostConversation}
          isSubmitting={false}
          conversationId={currentConversationId || ""}
          visitorEmail={visitorEmail}
        />
      </div>
    );
  }

  // Show conversation creation form
  if (!currentConversationId) {
    return (
      <div className="widget-container" ref={widgetRef}>
        <ConversationForm
          visitorName={visitorName}
          visitorEmail={visitorEmail}
          initialMessage={initialMessage}
          isCreatingConversation={isCreatingConversation}
          isFormValid={isFormValid}
          onVisitorNameChange={setVisitorName}
          onVisitorEmailChange={setVisitorEmail}
          onInitialMessageChange={setInitialMessage}
          onSubmit={handleCreateConversationClick}
          onClose={closeWidget}
          siteId={clientKey}
        />
      </div>
    );
  }

  // Main chat interface
  return (
    <div className="widget-container" ref={widgetRef}>
      <ChatHeader
        showDropdown={showDropdown}
        onDropdownToggle={() => setShowDropdown(!showDropdown)}
        onEndConversation={handleEndConversation}
        onClose={closeWidget}
      />
      <MessageList
        messages={messages}
        isLoading={isLoading}
        speakingMessageId={speakingMessageId}
        onSpeak={speakMessage}
        messagesEndRef={messagesEndRef}
      />
      {handoverStatus === ConversationHandoverStatus.UNASSIGNED && (
        <WaitingForSupportIndicator />
      )}
      <ChatInput
        inputValue={inputValue}
        isLoading={isLoading}
        isSending={isSending}
        listening={listening}
        browserSupportsSpeechRecognition={browserSupportsSpeechRecognition}
        uploadedImage={uploadedImage}
        onInputChange={setInputValue}
        onSubmit={handleSubmit}
        onToggleListening={toggleListening}
        onImageUpload={handleImageUpload}
        onInputResize={scrollToBottom}
        onClearChat={handleClearChat}
      />
      <ConfirmationModal
        isOpen={showEndConfirmation}
        title="End Conversation"
        message="Are you sure you want to end the conversation? You will see feedback options."
        confirmText="End Conversation"
        cancelText="Continue Chat"
        onConfirm={handleConfirmEndConversation}
        onCancel={handleCancelEndConversation}
      />
      <InactivityEndModal
        isOpen={showInactivityModal}
        title="End Conversation Due to Inactivity"
        message="Your conversation will end soon due to inactivity. Would you like to end it now or continue chatting?"
        confirmText="End Now"
        cancelText="Continue Chat"
        countdownSeconds={countdownSeconds}
        onConfirm={handleConfirmInactivityEnd}
        onCancel={handleCancelInactivityEnd}
      />
    </div>
  );
}
