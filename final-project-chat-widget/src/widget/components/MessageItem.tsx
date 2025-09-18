import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { SenderType } from '../enums';
import { Message } from '../types/chat.types';
import { FaRobot, FaHeadset } from 'react-icons/fa';
import { getPresignedURL } from '../services/s3';
import { useEffect, useState } from 'react';

interface MessageItemProps {
  message: Message;
  speakingMessageId: string | null;
  onSpeak: (text: string, messageId: string) => void;
  onReactToMessage: (
    status: 'like' | 'dislike' | 'unlike' | 'undislike',
    messageId: string,
  ) => void;
}

export function MessageItem({
  message,
  speakingMessageId,
  onReactToMessage,
  onSpeak,
}: MessageItemProps) {
  // Initialize feedback state from message metadata
  const [feedback, setFeedback] = useState<null | 'like' | 'dislike'>(null);

  useEffect(() => {
    if (message.metadata?.reaction?.like) {
      setFeedback('like');
    } else if (message.metadata?.reaction?.dislike) {
      setFeedback('dislike');
    } else {
      setFeedback(null);
    }
  }, [message.metadata?.reaction?.like, message.metadata?.reaction?.dislike]);

  const [hydratedContent, setHydratedContent] = useState(message.content);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  useEffect(() => {
    async function hydrateImages() {
      const replaced = await replaceImageKeysWithPresignedUrls(message.content);
      setHydratedContent(replaced);
    }

    hydrateImages();
  }, [message.content]);

  // Add this effect for the image in metadata
  useEffect(() => {
    async function fetchImageUrl() {
      if (message.metadata?.image?.key) {
        const url = await getPresignedURL(message.metadata.image.key);
        console.log(url);
        setImageUrl(url);
      } else {
        setImageUrl(null);
      }
    }
    fetchImageUrl();
  }, [message.metadata?.image?.key]);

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
    img: ({ src, alt }: any) =>
      src ? (
        <img
          src={src}
          alt={alt || 'Image'}
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
      ) : (
        <div className='widget-message-image-skeleton'>Image not available</div>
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
              {hydratedContent}
            </ReactMarkdown>
            {message.metadata?.image?.key &&
              (imageUrl ? (
                <img
                  className='widget-message-image'
                  src={imageUrl}
                  alt={message.metadata?.image?.filename || 'Uploaded image'}
                  title='Click to view full size'
                  onClick={() => window.open(imageUrl, '_blank')}
                  loading='lazy'
                />
              ) : (
                <div className='widget-message-image-skeleton'>
                  <span>Image not available</span>
                </div>
              ))}
          </div>
          <div className='widget-message-time'>
            {formatTime(message.createdAt)}
          </div>
          {message.senderType === SenderType.BOT && (
            <div className='widget-message-feedback'>
              <button
                className={`widget-feedback-btn${feedback === 'like' ? ' selected' : ''}`}
                onClick={() => {
                  const newFeedback = feedback === 'like' ? null : 'like';
                  setFeedback(newFeedback);
                  onReactToMessage(
                    newFeedback === 'like' ? 'like' : 'unlike',
                    message.id,
                  );
                }}
                aria-label='Like'
                title='Like'
                type='button'
              >
                {/* Like SVG */}
                <svg
                  width='22'
                  height='22'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <path d='M7 22V10M7 10V5.5A2.5 2.5 0 0 1 9.5 3h0A2.5 2.5 0 0 1 12 5.5V10m0 0h7.28a2 2 0 0 1 1.98 2.28l-1.38 9A2 2 0 0 1 17.91 23H7' />
                  <rect x='2' y='10' width='5' height='12' rx='2' />
                </svg>
              </button>
              <button
                className={`widget-feedback-btn${feedback === 'dislike' ? ' selected' : ''}`}
                onClick={() => {
                  const newFeedback = feedback === 'dislike' ? null : 'dislike';
                  setFeedback(newFeedback);
                  onReactToMessage(
                    newFeedback === 'dislike' ? 'dislike' : 'undislike',
                    message.id,
                  );
                }}
                aria-label='Dislike'
                title='Dislike'
                type='button'
              >
                {/* Dislike SVG */}
                <svg
                  width='22'
                  height='22'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                >
                  <path d='M7 2v12M7 14v4.5A2.5 2.5 0 0 0 9.5 21h0A2.5 2.5 0 0 0 12 18.5V14m0 0h7.28a2 2 0 0 0 1.98-2.28l-1.38-9A2 2 0 0 0 17.91 1H7' />
                  <rect x='2' y='2' width='5' height='12' rx='2' />
                </svg>
              </button>
            </div>
          )}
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
async function replaceImageKeysWithPresignedUrls(content: string) {
  const regex = /\{\{imageKey:(.+?)\}\}/g;
  let match;
  let result = content;
  while ((match = regex.exec(content)) !== null) {
    const imageKey = match[1];
    // Call backend to get fresh presigned URL
    const presignedUrl = await getPresignedURL(imageKey);
    result = result.replace(match[0], `![Product Image](${presignedUrl})`);
  }
  return result;
}
