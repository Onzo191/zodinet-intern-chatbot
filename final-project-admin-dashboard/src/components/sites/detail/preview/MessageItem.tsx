import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { SenderType } from '@/types';
import { Message } from '@/types/chatbot-behavior/chat.types';
import { FaHeadset, FaRobot } from 'react-icons/fa';

interface MessageItemProps {
  message: Message;
  speakingMessageId: string | null;
  onSpeak: (text: string, messageId: string) => void;
}

export function MessageItem({
  message,
  speakingMessageId,
  onSpeak,
}: MessageItemProps) {
  const formatTime = (date: Date | string) => {
    if (!date) {
      return '';
    }

    // Convert string to Date if needed
    const dateObj = date instanceof Date ? date : new Date(date);

    if (isNaN(dateObj.getTime())) {
      return '';
    }

    return dateObj.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  // Custom Markdown components that use CSS classes
  const markdownComponents = {
    a: ({ href, children, ...props }: any) => (
      <a href={href} {...props} target='_blank' rel='noopener noreferrer'>
        {children}
      </a>
    ),
  };

  return (
    <div className={`widget-message widget-message-${message.senderType}`}>
      {message.senderType === SenderType.BOT && (
        <div className='widget-message-avatar'>
          <FaRobot size={16} />
        </div>
      )}
      {message.senderType === SenderType.AGENT && (
        <div className='widget-message-avatar'>
          <FaHeadset size={16} />
        </div>
      )}
      <div className='widget-message-content'>
        <div className='widget-message-bubble'>
          {message.senderType !== SenderType.VISITOR && (
            <div className='widget-message-sender'>{message.senderType}</div>
          )}
          <div className='widget-markdown-content'>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {message.content}
            </ReactMarkdown>
            {message.metadata?.image?.url && (
              <img
                className='widget-message-image'
                src={message.metadata.image.url}
                alt={message.metadata.image.filename || 'Uploaded image'}
                title='Click to view full size'
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.open(message.metadata?.image?.url, '_blank')
                  }
                }}
                loading='lazy'
              />
            )}
          </div>
          <div className='widget-message-time'>
            {formatTime(message.createdAt)}
          </div>
        </div>
        {message.senderType === SenderType.BOT && (
          <div className='widget-message-actions'>
            <button
              className={`widget-speak-button ${speakingMessageId === message.id ? 'speaking' : ''}`}
              onClick={() => onSpeak(message.content, message.id)}
              title={
                speakingMessageId === message.id
                  ? 'Stop reading aloud'
                  : 'Read message aloud'
              }
              aria-label={
                speakingMessageId === message.id
                  ? 'Stop reading aloud'
                  : 'Read message aloud'
              }
            >
              {speakingMessageId === message.id ? (
                <svg
                  width='14'
                  height='14'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                >
                  <rect x='6' y='4' width='4' height='16' rx='2' />
                  <rect x='14' y='4' width='4' height='16' rx='2' />
                </svg>
              ) : (
                <svg
                  width='14'
                  height='14'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                >
                  <path d='M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z' />
                </svg>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
