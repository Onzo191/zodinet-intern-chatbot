import React, { useEffect } from 'react';

interface InactivityEndModalProps {
  isOpen: boolean;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  countdownSeconds?: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export const InactivityEndModal: React.FC<InactivityEndModalProps> = ({
  isOpen,
  title = 'End Conversation Due to Inactivity',
  message = 'Your conversation will end soon due to inactivity. Would you like to end it now or continue chatting?',
  confirmText = 'End Now',
  cancelText = 'Continue Chat',
  countdownSeconds = 10,
  onConfirm,
  onCancel,
}) => {

  useEffect(() => {
    // Auto-confirm when countdown reaches 0
    if (isOpen && countdownSeconds === 0) {
      onConfirm();
    }
  }, [isOpen, countdownSeconds, onConfirm]);

  if (!isOpen) return null;

  return (
    <div className='widget-modal-overlay' onClick={onCancel}>
      <div className='widget-modal' onClick={(e) => e.stopPropagation()}>
        <div className='widget-modal-header'>
          <div className='widget-modal-icon'>
            <svg width='24' height='24' viewBox='0 0 24 24' fill='currentColor'>
              <path d='M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20zm1 14h-2v-2h2v2zm0-4h-2V7h2v5z' />
            </svg>
          </div>
          <h3 className='widget-modal-title'>{title}</h3>
        </div>
        <div className='widget-modal-content'>
          {message}
          <div style={{ marginTop: 8, fontWeight: 600 }}>
            Auto ending in{' '}
            <span style={{ color: '#d9534f' }}>{countdownSeconds}</span>{' '}
            seconds.
          </div>
        </div>
        <div className='widget-modal-actions'>
          <button className='widget-modal-button' onClick={onConfirm}>
            {confirmText}
          </button>
          <button
            className='widget-modal-button'
            onClick={onCancel}
            style={{ marginLeft: 8 }}
          >
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  );
};
