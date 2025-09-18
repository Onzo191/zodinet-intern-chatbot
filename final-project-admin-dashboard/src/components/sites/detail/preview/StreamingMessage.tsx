import React, { useEffect, useRef } from 'react';
import Markdown from 'react-markdown';

interface StreamingMessageProps {
  message: string;
  markdown?: boolean;
  imageUrl?: string;
  imageFilename?: string;
}

const StreamingMessage: React.FC<StreamingMessageProps> = ({
  message,
  markdown,
  imageUrl,
  imageFilename,
}) => {
  const messageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messageRef.current) {
      messageRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [message]);

  // Custom Markdown components for links
  const markdownComponents = {
    a: ({ href, children, ...props }: any) => (
      <a href={href} {...props} target='_blank' rel='noopener noreferrer'>
        {children}
      </a>
    ),
  };

  return (
    <div className='widget-message widget-message-BOT'>
      <div className='widget-message-avatar'>
        {/* Bot avatar icon */}
        <svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
          <path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z' />
        </svg>
      </div>
      <div className='widget-message-content'>
        <div
          ref={messageRef}
          className='streaming-message-bubble'
          style={{
            animation: 'streaming 2.2s cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'opacity, transform',
          }}
        >
          <div className='streaming-message-sender'>Bot</div>
          <div className='widget-markdown-content'>
            {markdown ? (
              <Markdown components={markdownComponents}>{message}</Markdown>
            ) : (
              <span>{message}</span>
            )}
            {imageUrl && (
              <img
                className='widget-message-image'
                src={imageUrl}
                alt={imageFilename || 'Uploaded image'}
                title='Click to view full size'
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.open(imageUrl, '_blank')
                  }
                }}
                loading='lazy'
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamingMessage;
