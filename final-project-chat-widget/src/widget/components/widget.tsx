// React imports
import { useContext, FormEvent, useEffect, useState } from 'react';

// Context and stores
import { WidgetContext } from '../lib/context';
import { useChatStore } from '../stores/useChatStore';
import { useActiveStateStore } from '../stores/useActiveStateStore';

// Custom hooks
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useConversationForm } from '../hooks/useConversationForm';
import { useWidgetState } from '../hooks/useWidgetState';
import { useSpeechRecognitionEnhanced } from '../hooks/useSpeechRecognitionEnhanced';
import { useConversation } from '../hooks/useConversation';

// Components
import { WidgetLauncher } from './WidgetLauncher';
import { ConversationForm } from './ConversationForm';
import { ChatHeader } from './ChatHeader';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { PostConversationForm } from './PostConversationForm';
import { ConfirmationModal } from './ConfirmationModal';
import { InactivityEndModal } from './InactivityEndModal';
import { WaitingForSupportIndicator } from './WaitingForSupportIndicator';

// Services and utilities
import { handleCreateConversation } from '../services/conversationHandler';
import {
  sendTranscriptReceiveInformation,
  uploadImagesToS3,
} from '../services/conversation';

// Types and enums
import { SendMessageDto } from '../types/dto.types';
import { HandoverStatus } from '../types/conversation-status.type';
import { SenderType } from '../enums';

export function Widget() {
  // ==================== CONTEXT & STORES ====================
  const { isOpen, setIsOpen, clientKey, socketApi } = useContext(WidgetContext);
  const {
    sendMessage,
    reactToMessage,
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
    setMessageReaction,
  } = useChatStore();

  const {
    showInactivityModal,
    countdownSeconds,
    setLastActive,
    setInactivityTimeout,
    stopInactivityCountdown,
    resetInactivity,
  } = useActiveStateStore();

  // ==================== LOCAL STATE ====================
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [showEndConfirmation, setShowEndConfirmation] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // ==================== CONSTANTS ====================
  const INACTIVITY_MINUTES = 1;

  // ==================== CUSTOM HOOKS ====================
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
    if (showInactivityModal && countdownSeconds === 0) {
      handleConfirmInactivityEnd(); // or whatever your confirm handler is
    }
  }, [showInactivityModal, countdownSeconds]);

  // Initialize inactivity timeout (1 minute = 60000ms)
  useEffect(() => {
    setInactivityTimeout(INACTIVITY_MINUTES * 60 * 1000);
  }, [setInactivityTimeout]);

  // Track activity when messages change or conversation is active
  useEffect(() => {
    if (currentConversationId && !isPostConversation) {
      setLastActive();
    }
  }, [messages, currentConversationId, isPostConversation, setLastActive]);

  // Reset inactivity when widget closes or conversation ends
  useEffect(() => {
    if (!isOpen || isPostConversation || !currentConversationId) {
      resetInactivity();
    }
  }, [isOpen, isPostConversation, currentConversationId, resetInactivity]);

  // Track user activity when typing
  useEffect(() => {
    if (inputValue.length > 0 && currentConversationId && !isPostConversation) {
      setLastActive();
    }
  }, [inputValue, currentConversationId, isPostConversation, setLastActive]);

  // ==================== UTILITY FUNCTIONS ====================
  // Helper: check if user is near the bottom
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

  // Smooth scroll to bottom utility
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

  // ==================== EFFECTS ====================
  // Initialize inactivity timeout
  useEffect(() => {
    setInactivityTimeout(INACTIVITY_MINUTES * 60 * 1000);
  }, [setInactivityTimeout]);

  // Track activity when messages change or conversation is active
  useEffect(() => {
    if (currentConversationId && !isPostConversation) {
      setLastActive();
    }
  }, [messages, currentConversationId, isPostConversation, setLastActive]);

  // Reset inactivity when widget closes or conversation ends
  useEffect(() => {
    if (!isOpen || isPostConversation || !currentConversationId) {
      resetInactivity();
    }
  }, [isOpen, isPostConversation, currentConversationId, resetInactivity]);

  // Track user activity when typing
  useEffect(() => {
    if (inputValue.length > 0 && currentConversationId && !isPostConversation) {
      setLastActive();
    }
  }, [inputValue, currentConversationId, isPostConversation, setLastActive]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Only stick to bottom if user is near the bottom and not streaming
  useEffect(() => {
    if (!isChatbotStreaming && isUserNearBottom()) {
      smoothScrollToBottom();
    }
  }, [messages, isChatbotStreaming]);

  // Auto-scroll when input size changes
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

  // Scroll to bottom when widget opens and has conversation
  useEffect(() => {
    if (isOpen && currentConversationId && messages && messages.length > 0) {
      setTimeout(() => {
        smoothScrollToBottom();
      }, 100);
    }
  }, [isOpen, currentConversationId]);

  // Stop speech when widget is closed
  useEffect(() => {
    if (!isOpen && isSpeaking) {
      stopSpeaking();
    }
  }, [isOpen, isSpeaking, stopSpeaking]);

  // Clear uploaded image when conversation is cleared
  useEffect(() => {
    if (messages.length === 0) {
      setUploadedImage(null);
    }
  }, [messages.length]);

  // ==================== EVENT HANDLERS ====================
  // Handle creating a new conversation
  const handleCreateConversationClick = async () => {
    setIsCreatingConversation(true);

    try {
      const conversationId = await handleCreateConversation({
        clientKey,
        visitorName,
        visitorEmail,
        onConversationCreated: setCurrentConversationId,
        onJoinConversation: joinConversation,
        onCreateConversationSocket: createConversationSocket,
      });

      // Send initial message if present
      if (initialMessage.trim()) {
        sendMessage({
          content: initialMessage.trim(),
          conversationId,
          senderType: SenderType.VISITOR,
        });
      }
      setHandoverStatus(HandoverStatus.BOT);
      setIsCreatingConversation(false);
      setIsPostConversation(false);
      resetForm(true); // Preserve email for PostConversationForm
    } catch (error) {
      console.error(error);
      setIsCreatingConversation(false);
      alert(
        error instanceof Error
          ? error.message
          : 'Failed to create conversation. Please try again.',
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
        console.error('Failed to upload image:', error);
        alert('Failed to upload image. Please try again.');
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
    setInputValue('');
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
    // handleCleaningUpConversation();
  };

  const handleConfirmEndConversation = () => {
    leaveConversationRoom(currentConversationId);
    setShowEndConfirmation(false);
    endConversation(currentConversationId);
    setIsPostConversation(true);
  };

  const handleCancelEndConversation = () => {
    setShowEndConfirmation(false);
  };

  // ==================== INACTIVITY HANDLERS ====================
  const handleConfirmInactivityEnd = () => {
    stopInactivityCountdown();
    handleConfirmEndConversation();
  };

  const handleCancelInactivityEnd = () => {
    stopInactivityCountdown();
    // Reset the inactivity by marking user as active
    setLastActive();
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
    resetConversation();
    setIsPostConversation(false);
    resetForm();
  };

  const handleSkipPostConversation = () => {
    handleCleaningUpConversation();
    setIsPostConversation(false);
  };

  const handleReactToMessage = (
    status: 'like' | 'dislike' | 'unlike' | 'undislike',
    messageId: string,
  ) => {
    setMessageReaction(messageId, status);
    reactToMessage({ status, messageId });
  };

  // ==================== RENDER LOGIC ====================
  // Widget is closed - show launcher
  return (
    <>
      <WidgetLauncher
        onToggle={() => setIsOpen(!isOpen)}
        isOpen={isOpen}
        messages={messages}
      />

      {isOpen && (
        <div className='widget-container' ref={widgetRef}>
          {/* Show post-conversation feedback form */}
          {isPostConversation && currentConversationId ? (
            <PostConversationForm
              onTranscriptRequest={handlePostConversationFormSubmit}
              onClose={closeWidget}
              onSkip={handleSkipPostConversation}
              isSubmitting={false}
              conversationId={currentConversationId || ''}
              visitorEmail={visitorEmail}
            />
          ) : !currentConversationId ? (
            /* Show conversation creation form */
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
          ) : (
            /* Main chat interface */
            <>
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
                onReactToMessage={handleReactToMessage}
                messagesEndRef={messagesEndRef}
              />
              {handoverStatus === HandoverStatus.UNASSIGNED && (
                <WaitingForSupportIndicator />
              )}
              <ChatInput
                conversationId={currentConversationId}
                inputValue={inputValue}
                isLoading={isLoading}
                isSending={isSending}
                listening={listening}
                browserSupportsSpeechRecognition={
                  browserSupportsSpeechRecognition
                }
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
                title='End Conversation'
                message='Are you sure you want to end the conversation? You will see feedback options.'
                confirmText='End Conversation'
                cancelText='Continue Chat'
                onConfirm={handleConfirmEndConversation}
                onCancel={handleCancelEndConversation}
              />
              <InactivityEndModal
                isOpen={showInactivityModal}
                title='End Conversation Due to Inactivity'
                message='Your conversation will end soon due to inactivity. Would you like to end it now or continue chatting?'
                confirmText='End Now'
                cancelText='Continue Chat'
                countdownSeconds={countdownSeconds}
                onConfirm={handleConfirmInactivityEnd}
                onCancel={handleCancelInactivityEnd}
              />
            </>
          )}
        </div>
      )}
    </>
  );
}
