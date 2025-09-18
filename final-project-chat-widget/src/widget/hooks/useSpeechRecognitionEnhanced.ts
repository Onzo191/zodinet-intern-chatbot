import { useCallback, useEffect } from 'react';
import SpeechRecognition, {
  useSpeechRecognition,
} from 'react-speech-recognition';

interface UseSpeechRecognitionEnhancedReturn {
  transcript: string;
  listening: boolean;
  browserSupportsSpeechRecognition: boolean;
  startListening: () => Promise<void>;
  stopListening: () => Promise<void>;
  toggleListening: () => void;
  resetTranscript: () => void;
}

export function useSpeechRecognitionEnhanced(
  onTranscriptChange: (transcript: string) => void,
): UseSpeechRecognitionEnhancedReturn {
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  // Log speech recognition state changes
  useEffect(() => {
    console.log('Speech recognition listening state:', listening);
    if (!listening && transcript) {
      console.log('Speech recognition stopped, final transcript:', transcript);
    }
  }, [listening, transcript]);

  useEffect(() => {
    if (transcript) {
      console.log('Speech transcript updated:', transcript);
      console.log('Transcript length:', transcript.length);
      onTranscriptChange(transcript);
    } else {
      console.log('Transcript is empty or undefined');
    }
  }, [transcript, onTranscriptChange]);

  const startListening = useCallback(async () => {
    try {
      console.log(
        'Requesting microphone permission and starting speech recognition...',
      );

      // Check if the browser supports speech recognition
      if (!browserSupportsSpeechRecognition) {
        alert(
          'Your browser does not support speech recognition. Please use Chrome, Edge, or Safari.',
        );
        return;
      }

      // Check microphone permission
      if (navigator.permissions) {
        const permission = await navigator.permissions.query({
          name: 'microphone' as PermissionName,
        });
        console.log('Microphone permission status:', permission.state);

        if (permission.state === 'denied') {
          alert(
            'Microphone access denied. Please enable microphone permissions in your browser settings.',
          );
          return;
        }
      }

      resetTranscript();

      // This should trigger the browser's microphone permission prompt if not already granted
      SpeechRecognition.startListening({
        continuous: true, // Keep listening until manually stopped
        language: 'en-US',
      });

      console.log('Speech recognition started');
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      alert(
        'Could not access microphone. Please check your browser permissions and try again.',
      );
    }
  }, [browserSupportsSpeechRecognition, resetTranscript]);

  const stopListening = useCallback(async () => {
    console.log('Stopping speech recognition');
    await SpeechRecognition.stopListening();
  }, []);

  const toggleListening = useCallback(() => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  }, [listening, startListening, stopListening]);

  return {
    transcript,
    listening,
    browserSupportsSpeechRecognition,
    startListening,
    stopListening,
    toggleListening,
    resetTranscript,
  };
}
