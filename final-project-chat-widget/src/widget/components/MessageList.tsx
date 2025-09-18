import { MessageItem } from './MessageItem';
import { Message } from '../types/chat.types';
import ChatbotThinking from './ChatbotThinking';
import StreamingMessage from './StreamingMessage';
import { useChatStore } from '../stores/useChatStore';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  speakingMessageId: string | null;
  onSpeak: (text: string, messageId: string) => void;
  onReactToMessage: (
    status: 'like' | 'dislike' | 'unlike' | 'undislike',
    messageId: string,
  ) => void;

  messagesEndRef: React.RefObject<HTMLDivElement>;
}

export function MessageList({
  messages,
  isLoading,
  speakingMessageId,
  onSpeak,
  onReactToMessage,
  messagesEndRef,
}: MessageListProps) {
  const isChatbotThinking = useChatStore((state) => state.isChatbotThinking);
  const isChatbotStreaming = useChatStore((state) => state.isChatbotStreaming);
  const streamingMessage = useChatStore((state) => state.streamingMessage);
  if (messages.length === 0) {
    return (
      <div className='widget-messages'>
        <div className='widget-welcome'>
          <div className='widget-welcome-avatar'>💬</div>
          <h4>Welcome to our chat!</h4>
          <p>How can we help you today?</p>
        </div>
      </div>
    );
  }

  return (
    <div className='widget-messages'>
      <div className='widget-messages-list'>
        {messages.map((message: Message) => (
          <MessageItem
            onReactToMessage={onReactToMessage}
            key={message.id}
            message={message}
            speakingMessageId={speakingMessageId}
            onSpeak={onSpeak}
          />
        ))}

        {/* Show thinking or streaming, but not both */}
        {isChatbotThinking && !isChatbotStreaming && <ChatbotThinking />}
        {isChatbotStreaming && (
          <StreamingMessage message={streamingMessage} markdown />
        )}

        {isLoading && (
          <div className='widget-message widget-message-bot'>
            <div className='widget-message-avatar'>
              <svg
                width='16'
                height='16'
                viewBox='0 0 24 24'
                fill='currentColor'
              >
                <path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z' />
              </svg>
            </div>
            <div className='widget-message-content'>
              <div className='widget-message-bubble'>
                <div className='widget-typing-indicator'>
                  <div className='widget-typing-dot'></div>
                  <div className='widget-typing-dot'></div>
                  <div className='widget-typing-dot'></div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
