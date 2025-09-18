import fs from 'fs';
import { AppearanceColor } from '../enums/appearance-color.enum';
import { AppearancePosition } from '../enums/appearance-position';

export const getChatbotAppearanceCSS = (
  color: AppearanceColor,
  position: AppearancePosition,
) => {
  if (
    color === AppearanceColor.DEFAULT &&
    position === AppearancePosition.DEFAULT
  ) {
    return '';
  }

  // Define color palettes
  const colorPalettes = {
    red: {
      primary: '#ef4444', // red-500
      hover: '#dc2626', // red-600
      shadow: 'rgba(239, 68, 68, 0.4)',
      hoverShadow: 'rgba(220, 38, 38, 0.5)',
      focus: 'rgba(239, 68, 68, 0.2)',
    },
    green: {
      primary: '#22c55e', // green-500
      hover: '#16a34a', // green-600
      shadow: 'rgba(34, 197, 94, 0.4)',
      hoverShadow: 'rgba(22, 163, 74, 0.5)',
      focus: 'rgba(34, 197, 94, 0.2)',
    },
    blue: {
      primary: '#3b82f6', // blue-500
      hover: '#2563eb', // blue-600
      shadow: 'rgba(59, 130, 246, 0.4)',
      hoverShadow: 'rgba(37, 99, 235, 0.5)',
      focus: 'rgba(59, 130, 246, 0.2)',
    },
  };

  // Define positioning styles - use bottom-right as default if position is default
  const actualPosition = position === 'default' ? 'bottom-right' : position;
  const positionStyles =
    actualPosition === 'bottom-left'
      ? 'left: 1.5rem !important; right: auto !important;'
      : 'right: 1.5rem !important; left: auto !important;';
  const mobilePositionStyles =
    actualPosition === 'bottom-left'
      ? 'left: 1rem !important; right: auto !important;'
      : 'right: 1rem !important; left: auto !important;';

  return color === 'default'
    ? `
      /* Widget Positioning Only */
      .widget-launcher {
        bottom: 1.5rem !important;
        ${positionStyles}
      }
      @media (max-width: 768px) {
        .widget-launcher {
          bottom: 1rem !important;
          ${mobilePositionStyles}
        }
      }
      .widget-container {
        ${positionStyles}
      }
      @media (max-width: 768px) {
        .widget-container {
          bottom: 1rem !important;
          ${mobilePositionStyles}
        }
      }
    `
    : position === 'default'
      ? (() => {
          const colors = colorPalettes[color];
          return `
          /* Widget Color Styling with Default Position */
          .widget-launcher {
            bottom: 1.5rem !important;
            right: 1.5rem !important;
            left: auto !important;
          }
          @media (max-width: 768px) {
            .widget-launcher {
              bottom: 1rem !important;
              right: 1rem !important;
              left: auto !important;
            }
          }
          .widget-launcher-button {
            background-image: none !important;
            background-color: ${colors.primary} !important;
            --tw-gradient-from: transparent !important;
            --tw-gradient-to: transparent !important;
            --tw-gradient-stops: transparent !important;
            --tw-shadow: 0 10px 40px ${colors.shadow} !important;
          }
          .widget-launcher-button:hover {
            background-color: ${colors.hover} !important;
            background-image: none !important;
            --tw-gradient-from: transparent !important;
            --tw-gradient-to: transparent !important;
            --tw-gradient-stops: transparent !important;
            --tw-shadow: 0 15px 50px ${colors.hoverShadow} !important;
          }
          .widget-header {
            background-image: none !important;
            background-color: ${colors.primary} !important;
            --tw-gradient-from: transparent !important;
            --tw-gradient-to: transparent !important;
            --tw-gradient-stops: transparent !important;
          }
          .widget-send-button {
            background-color: ${colors.primary} !important;
            background-image: none !important;
            --tw-shadow: 0 4px 15px ${colors.shadow} !important;
            --tw-gradient-from: transparent !important;
            --tw-gradient-to: transparent !important;
            --tw-gradient-stops: transparent !important;
          }
          .widget-send-button:hover {
            background-color: ${colors.hover} !important;
            background-image: none !important;
            box-shadow: 0 4px 14px 0 ${colors.hoverShadow} !important;
          }
        `;
        })()
      : (() => {
          const colors = colorPalettes[color];
          let cssTemplate = `
  /* Widget Launcher Button */
.widget-launcher {
  bottom: 1.5rem !important;
  ${positionStyles}
}

/* Mobile responsive overrides */
@media (max-width: 640px) {
  .widget-launcher {
    bottom: 1rem !important;
    ${mobilePositionStyles}
  }
}
  .widget-container {
      ${positionStyles}
    }
    @media (max-width: 768px) {
      .widget-container {
        bottom: 1rem !important;
        ${mobilePositionStyles}
      }
    }

.widget-launcher-button {
  /* Override gradient with simple background */
  background-image: none !important;
  background-color: ${colors.primary} !important;
 
  /* Override gradient variables to prevent conflicts */
  --tw-gradient-from: transparent !important;
  --tw-gradient-to: transparent !important;
  --tw-gradient-stops: transparent !important;
 
  /* Override shadow color */
  --tw-shadow: 0 10px 40px ${colors.shadow} !important;
}
 
.widget-launcher-button:hover {
  background-color: ${colors.hover} !important;
  background-image: none !important;
  --tw-gradient-from: transparent !important;
  --tw-gradient-to: transparent !important;
  --tw-gradient-stops: transparent !important;
  --tw-shadow: 0 15px 50px ${colors.hoverShadow} !important;
}

/* Widget Container */


 
/* Widget Header */
.widget-header {
  ${getGradientPatternForPrimaryColor(colors)}
}
 
/* Dropdown Item Icons */
.widget-dropdown-item svg {
  color: ${colors.primary} !important;
}
/* Create Conversation Button */
.conversation-layer-button { 
  ${getGradientPatternForPrimaryColor(colors)}
}

.conversation-layer-button:hover {
  background-color: ${colors.hover} !important;
  background-image: none !important;
  --tw-gradient-from: transparent !important;
  --tw-gradient-to: transparent !important;
  --tw-gradient-stops: transparent !important;
  --tw-shadow: 0 15px 50px ${colors.hoverShadow} !important;
}

.conversation-layer-button:hover:not(:disabled) {
  --tw-scale-x: 1.02;
  --tw-scale-y: 1.02;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));
}
.conversation-layer-button:disabled {
  cursor: not-allowed;
  --tw-bg-opacity: 1;
  background-color: ${colors.hover} !important;
  opacity: 0.6;
}
.conversation-layer-button:disabled:hover {
  --tw-scale-x: 1;
  --tw-scale-y: 1;
  transform: translate(var(--tw-translate-x), var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y));
}

/* Dark mode for disabled conversation layer button */
@media (prefers-color-scheme: dark) {
  .conversation-layer-button:disabled {
    --tw-bg-opacity: 1;
    background-color: ${colors.hover} !important;
  }
}

/* Avatar gradients for sender types, matching selected color palette */
.widget-message-VISITOR .widget-message-bubble {
  ${getGradientPatternForPrimaryColor(colors)}
  box-shadow: 0 0 0 2px ${colors.shadow} !important;
}

.widget-message-BOT .widget-message-avatar,
    .widget-message-AGENT .widget-message-avatar {
      ${getGradientPatternForPrimaryColor(colors)}
}
@media (prefers-color-scheme: dark) {
      .widget-message-BOT .widget-message-avatar,
    .widget-message-AGENT .widget-message-avatar {
      ${getGradientPatternForPrimaryColor(colors)}
}
      }

.widget-message-time {
  color: #000000 !important;
}
/* Dark mode for message time */
@media (prefers-color-scheme: dark) {
    .widget-message-time {
    color: #ffffff !important;
  }
  }
 
/* Send Button */
.widget-send-button {
  ${getGradientPatternForPrimaryColor(colors)}
}
 
.widget-send-button:hover {
  background-color: ${colors.hover} !important;
  background-image: none !important;
  box-shadow: transparent !important;
}
 
.widget-send-button:focus {
  background-color: ${colors.hover} !important;
  background-image: none !important;
  box-shadow: transparent !important;
}
 
/* Voice Button */
.widget-voice-button {
  background-color: ${colors.primary} !important;
  background-image: none !important;
  --tw-gradient-from: transparent !important;
  --tw-gradient-to: transparent !important;
  --tw-gradient-stops: transparent !important;
}
 
/* Voice Button Recording State */
.widget-voice-button.recording {
  background-color: ${colors.hover} !important;
  background-image: none !important;
}
 
/* Message Input Focus */
.widget-message-input:focus {
  border-color: ${colors.primary} !important;
  box-shadow: 0 0 0 2px ${colors.focus} !important;
}
 
/* Loading/typing indicators */
.widget-typing-indicator {
  color: ${colors.primary} !important;
}
 
/* Any other gradient backgrounds that might appear */
.widget-gradient-bg {
  background-image: none !important;
  background-color: ${colors.primary} !important;
  --tw-gradient-from: transparent !important;
  --tw-gradient-to: transparent !important;
  --tw-gradient-stops: transparent !important;
}
 
/* Override any remaining gradient references */
.bg-gradient-to-r {
  background-image: none !important;
  background-color: ${colors.primary} !important;
}
 
.from-blue-600 {
  --tw-gradient-from: transparent !important;
}
 
.to-purple-600 {
  --tw-gradient-to: transparent !important;
}
 
.via-purple-600 {
  --tw-gradient-via-position: transparent !important;
}`;
          return cssTemplate;
        })();
};

export const getChatbotAppearanceCSSFile = (
  siteId: string,
  color: AppearanceColor,
  position: AppearancePosition,
) => {
  const filename = `${siteId}-chatbot-appearance.css`;
  const cssContent = getChatbotAppearanceCSS(color, position);

  fs.writeFileSync(filename, cssContent);
  return filename;
};

function getGradientPatternForPrimaryColor(colors: {
  primary: string;
  hover: string;
}) {
  // Helper to convert hex to rgb string
  const hexToRgb = (hex: string) =>
    `${parseInt(hex.slice(1, 3), 16)} ${parseInt(hex.slice(3, 5), 16)} ${parseInt(hex.slice(5, 7), 16)}`;

  return `

  background-image: linear-gradient(to bottom right, var(--tw-gradient-stops));
  --tw-gradient-from: ${colors.primary} var(--tw-gradient-from-position);
  --tw-gradient-to: rgb(${hexToRgb(colors.primary)} / 0) var(--tw-gradient-to-position);
  --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);
  --tw-gradient-to: ${colors.hover} var(--tw-gradient-to-position);

`;
}
