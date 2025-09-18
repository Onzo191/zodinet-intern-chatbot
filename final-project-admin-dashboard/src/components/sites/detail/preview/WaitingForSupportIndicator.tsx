import React from 'react';

interface WaitingForSupportIndicatorProps {
  className?: string;
}

export function WaitingForSupportIndicator({
  className = '',
}: WaitingForSupportIndicatorProps) {
  return (
    <div className={`waiting-for-support-indicator ${className}`}>
      <div className='waiting-content'>
        <div className='waiting-spinner'>
          <div className='spinner'></div>
        </div>
        <div className='waiting-text'>
          <p className='waiting-title'>Waiting for support</p>
          <p className='waiting-subtitle'>
            A human agent will be with you shortly
          </p>
        </div>
      </div>
    </div>
  );
}
