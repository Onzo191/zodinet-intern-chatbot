interface ChatHeaderProps {
  showDropdown: boolean;
  onDropdownToggle: () => void;
  onEndConversation: () => void;
  onClose: () => void;
}

export function ChatHeader({
  showDropdown,
  onDropdownToggle,
  onEndConversation,
  onClose,
}: ChatHeaderProps) {
  return (
    <div className='widget-header'>
      <div className='widget-header-info'>
        <div className='widget-avatar'>
          <svg width='20' height='20' viewBox='0 0 24 24' fill='currentColor'>
            <path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z' />
          </svg>
        </div>
        <div className='widget-header-text'>
          <h3 className='widget-title'>Chat with us</h3>
          <div className='widget-status'>
            <div className='widget-status-dot'></div>
            <span className='widget-subtitle'>
              We typically reply in a few minutes
            </span>
          </div>
        </div>
      </div>

      {/* Header Actions */}
      <div className='widget-header-actions'>
        {/* Dropdown Menu */}
        <div className='widget-menu'>
          <button
            className='widget-menu-button'
            onClick={onDropdownToggle}
            aria-label='Menu options'
          >
            <svg
              width='16'
              height='16'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='2'
            >
              <line x1='3' y1='6' x2='21' y2='6'></line>
              <line x1='3' y1='12' x2='21' y2='12'></line>
              <line x1='3' y1='18' x2='21' y2='18'></line>
            </svg>
          </button>

          {showDropdown && (
            <div
              className='widget-dropdown'
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className='widget-dropdown-item' onClick={onEndConversation}>
                <svg
                  width='16'
                  height='16'
                  viewBox='0 0 24 24'
                  fill='currentColor'
                >
                  <path d='M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z' />
                </svg>
                <span
                  onClick={() => {
                    console.log('Clicked');
                  }}
                >
                  End Conversation
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Close Button */}
        <button
          className='widget-close-button'
          onClick={onClose}
          aria-label='Close chat'
        >
          <svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
            <path d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z' />
          </svg>
        </button>
      </div>
    </div>
  );
}
