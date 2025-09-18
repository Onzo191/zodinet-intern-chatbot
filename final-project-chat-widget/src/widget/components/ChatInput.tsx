import { FormEvent, useRef, useEffect, useState } from 'react';
import { ConversationStatus } from '../types/conversation-status.type';
import { useChatStore } from '../stores/useChatStore';

interface ChatInputProps {
  conversationId?: string;
  inputValue: string;
  isLoading: boolean;
  isSending: boolean;
  listening: boolean;
  browserSupportsSpeechRecognition: boolean;
  uploadedImage?: File | null;
  onInputChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  onToggleListening: () => void;
  onImageUpload?: (file: File | null) => void;
  onInputResize?: () => void;
  onClearChat?: (conversationId?: string) => void;
}

export function ChatInput({
  conversationId,
  inputValue,
  isLoading,
  isSending,
  listening,
  browserSupportsSpeechRecognition,
  uploadedImage,
  onInputChange,
  onSubmit,
  onToggleListening,
  onImageUpload,
  onInputResize,
  onClearChat,
}: ChatInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { status } = useChatStore();
  const isChatDisabled =
    status === ConversationStatus.CLOSEDBYAGENT ||
    status === ConversationStatus.CLOSEDBYVISITOR;
  const [isDragOver, setIsDragOver] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      const previousHeight = textarea.offsetHeight;
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;

      const newHeight = textarea.offsetHeight;
      if (previousHeight !== newHeight && onInputResize) {
        onInputResize();
      }
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [inputValue]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (file.type.startsWith('image/')) {
      onImageUpload?.(file);
    } else {
      setErrorMessage(
        `"${file.name}" is not a valid image file. Please select a JPG, PNG, GIF, or other image format.`,
      );
      setShowErrorModal(true);
    }
  };

  const handleRemoveImage = () => {
    onImageUpload?.(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onInputChange(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }
  };

  const handleClearChat = () => {
    console.log('tét:', conversationId);
    onClearChat?.(conversationId);
  };

  // Drag and Drop handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Only set drag over to false if we're leaving the container entirely
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;

    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setIsDragOver(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const closeErrorModal = () => {
    setShowErrorModal(false);
    setErrorMessage('');
  };

  return (
    <>
      <div className='widget-input'>
        <form className='widget-input-form' onSubmit={onSubmit}>
          {uploadedImage && (
            <div className='widget-image-preview'>
              <div className='widget-image-container'>
                <img
                  src={URL.createObjectURL(uploadedImage)}
                  alt='Uploaded preview'
                  className='widget-preview-image'
                />
                <button
                  type='button'
                  className='widget-remove-image'
                  onClick={handleRemoveImage}
                  aria-label='Remove image'
                >
                  <svg
                    width='16'
                    height='16'
                    viewBox='0 0 24 24'
                    fill='currentColor'
                  >
                    <path d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z' />
                  </svg>
                </button>
              </div>
            </div>
          )}
          <div
            className={`widget-input-container ${isDragOver ? 'drag-over' : ''}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            style={{ position: 'relative' }}
          >
            {isDragOver && (
              <div className='widget-drop-overlay'>
                <div className='widget-drop-text'>
                  Drop image here to upload
                </div>
              </div>
            )}
            <input
              ref={fileInputRef}
              type='file'
              accept='image/*'
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
            <button
              type='button'
              className='widget-upload-button'
              onClick={triggerFileUpload}
              disabled={isLoading || isSending || isChatDisabled}
              aria-label='Upload image'
              title='Upload an image'
            >
              <svg
                width='16'
                height='16'
                viewBox='0 0 24 24'
                fill='currentColor'
              >
                <path d='M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z' />
              </svg>
            </button>
            <textarea
              ref={textareaRef}
              className='widget-input-field'
              placeholder={
                isChatDisabled
                  ? 'This conversation has been closed'
                  : isSending
                    ? 'Sending...'
                    : 'Type your message...'
              }
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onInput={adjustTextareaHeight}
              disabled={isLoading || isSending || isChatDisabled}
              rows={1}
            />

            <button
              type='submit'
              className={`widget-send-button ${isSending ? 'sending' : ''}`}
              disabled={
                isLoading ||
                isChatDisabled ||
                isSending ||
                (!inputValue.trim() && !uploadedImage)
              }
              aria-label={isSending ? 'Sending message...' : 'Send message'}
            >
              {isSending ? (
                <svg
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                  className='animate-spin'
                >
                  <path d='M12,4V2A10,10 0 0,0 2,12H4A8,8 0 0,1 12,4Z' />
                </svg>
              ) : (
                <svg
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                >
                  <path d='M2.01 21L23 12 2.01 3 2 10l15 2-15 2z' />
                </svg>
              )}
            </button>
            <button
              type='button'
              className={`widget-mic-button${listening ? ' listening' : ''}`}
              onClick={onToggleListening}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
              disabled={
                !browserSupportsSpeechRecognition ||
                isLoading ||
                isSending ||
                isChatDisabled
              }
              title={
                listening
                  ? 'Recording... Click to stop'
                  : 'Click to start voice recording'
              }
            >
              {listening ? (
                <svg
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                >
                  <rect x='6' y='4' width='4' height='16' rx='2' />
                  <rect x='14' y='4' width='4' height='16' rx='2' />
                </svg>
              ) : (
                <svg
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                >
                  <path d='M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zm5 9a5 5 0 0 1-10 0H5a7 7 0 0 0 14 0h-2zm-5 8a7 7 0 0 0 7-7h2a9 9 0 0 1-18 0h2a7 7 0 0 0 7 7z' />
                </svg>
              )}
            </button>
            {!browserSupportsSpeechRecognition && (
              <div className='widget-speech-warning'>
                Your browser does not support speech recognition.
              </div>
            )}
          </div>
          {isChatDisabled && (
            <div
              style={{
                marginTop: 8,
                padding: '6px 12px',
                background: '#f8d7da',
                color: '#842029',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 600,
                textAlign: 'center',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>
                {status === ConversationStatus.CLOSEDBYAGENT
                  ? 'This chat was closed by the agent'
                  : 'This chat was closed by the visitor'}
              </span>
              <button
                type='button'
                onClick={handleClearChat}
                style={{
                  background: '#842029',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  padding: '2px 8px',
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                Clear Chat
              </button>
            </div>
          )}{' '}
        </form>
      </div>

      {/* Error Modal */}
      {showErrorModal && (
        <div className='widget-modal-overlay' onClick={closeErrorModal}>
          <div className='widget-modal' onClick={(e) => e.stopPropagation()}>
            <div className='widget-modal-header'>
              <div className='widget-modal-icon'>
                <svg
                  width='24'
                  height='24'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                >
                  <path d='M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20zm1 14h-2v-2h2v2zm0-4h-2V7h2v5z' />
                </svg>
              </div>
              <h3 className='widget-modal-title'>Invalid File Type</h3>
            </div>
            <div className='widget-modal-content'>{errorMessage}</div>
            <div className='widget-modal-actions'>
              <button className='widget-modal-button' onClick={closeErrorModal}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
