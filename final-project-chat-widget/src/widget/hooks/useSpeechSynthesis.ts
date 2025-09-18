import { useState, useCallback, useEffect } from 'react';

interface UseSpeechSynthesisReturn {
  isSpeaking: boolean;
  speakingMessageId: string | null;
  speakMessage: (text: string, messageId: string) => void;
  stopSpeaking: () => void;
}

export function useSpeechSynthesis(): UseSpeechSynthesisReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(
    null,
  );

  const cleanMarkdownText = useCallback((text: string): string => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
      .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown
      .replace(/`(.*?)`/g, '$1') // Remove code markdown
      .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove link markdown, keep text
      .replace(/#{1,6}\s/g, '') // Remove header markdown
      .replace(/>/g, '') // Remove blockquote markdown
      .replace(/\{\{imageKey:.*?\}\}/g, '') // Remove image keys
      .replace(/https?:\/\/\S+/g, '') // Remove URLs
      .replace(/\n/g, ' ') // Replace newlines with spaces
      .trim();
  }, []);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setSpeakingMessageId(null);
    }
  }, []);

  const speakMessage = useCallback(
    (text: string, messageId: string) => {
      // If already speaking this message, stop it
      if (isSpeaking && speakingMessageId === messageId) {
        stopSpeaking();
        return;
      }

      // Always stop any current speech before starting new one
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        // Reset state immediately to allow new speech to start
        setIsSpeaking(false);
        setSpeakingMessageId(null);
      }

      const cleanText = cleanMarkdownText(text);

      if ('speechSynthesis' in window && cleanText) {
        // Small delay to ensure previous speech is fully cancelled
        setTimeout(() => {
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.rate = 0.9;
          utterance.pitch = 1;
          utterance.volume = 1;

          // Set up event listeners
          utterance.onstart = () => {
            setIsSpeaking(true);
            setSpeakingMessageId(messageId);
          };

          utterance.onend = () => {
            setIsSpeaking(false);
            setSpeakingMessageId(null);
          };

          utterance.onerror = () => {
            setIsSpeaking(false);
            setSpeakingMessageId(null);
          };

          window.speechSynthesis.speak(utterance);
        }, 50);
      }
    },
    [isSpeaking, speakingMessageId, cleanMarkdownText, stopSpeaking],
  );

  // Cleanup speech when component unmounts
  useEffect(() => {
    return () => {
      if (isSpeaking) {
        stopSpeaking();
      }
    };
  }, [isSpeaking, stopSpeaking]);

  return {
    isSpeaking,
    speakingMessageId,
    speakMessage,
    stopSpeaking,
  };
}
