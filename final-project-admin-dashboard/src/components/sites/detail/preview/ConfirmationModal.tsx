interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  return (
    <div className='confirmation-overlay'>
      <div className='confirmation-modal'>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className='confirmation-buttons'>
          <button className='btn-cancel' onClick={onCancel}>
            {cancelText}
          </button>
          <button className='btn-confirm' onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
