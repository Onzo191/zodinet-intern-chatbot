import { useState, useCallback, useEffect, useRef } from 'react';

interface UseWidgetStateReturn {
  showDropdown: boolean;
  setShowDropdown: (show: boolean) => void;
  inputValue: string;
  setInputValue: (value: string) => void;
  widgetRef: React.RefObject<HTMLDivElement>;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  scrollToBottom: () => void;
}

export function useWidgetState(): UseWidgetStateReturn {
  const [showDropdown, setShowDropdown] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const widgetRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Handle click outside to close dropdown only
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        widgetRef.current &&
        !widgetRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showDropdown]);

  return {
    showDropdown,
    setShowDropdown,
    inputValue,
    setInputValue,
    widgetRef,
    messagesEndRef,
    scrollToBottom,
  };
}
