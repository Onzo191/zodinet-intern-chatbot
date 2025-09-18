import { SenderType } from '@/types';
import { Message } from '@/types/chatbot-behavior/chat.types';
import { useEffect, useState } from 'react';

interface WidgetLauncherProps {
  onToggle: () => void;
  isOpen: boolean;
  messages: Message[];
}

export function WidgetLauncher({ onToggle, isOpen, messages }: WidgetLauncherProps) {
  const [lastReadMessageCount, setLastReadMessageCount] = useState(0);

  const unreadMessageCount = messages.filter(
    (m: Message) => m.senderType === SenderType.BOT || m.senderType === SenderType.AGENT,
  ).length;

  useEffect(() => {
    if (isOpen) {
      setLastReadMessageCount(unreadMessageCount);
    }
  }, [isOpen, unreadMessageCount]);

  // Calculate unread bot messages (only new ones since last opened)
  const unreadBotMessages = Math.max(0, unreadMessageCount - lastReadMessageCount);

  return (
    <div className='widget-launcher'>
      <button
        className='widget-launcher-button'
        onClick={onToggle}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? (
          <svg
            width='24'
            height='24'
            viewBox='0 0 24 24'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
          </svg>
        ) : (
          <svg
            width='24'
            height='24'
            viewBox='0 0 24 24'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
          </svg>
        )}
      </button>
      {!isOpen && unreadBotMessages > 0 && (
        <div className='widget-notification-badge'>{unreadBotMessages}</div>
      )}
    </div>
  );
}
