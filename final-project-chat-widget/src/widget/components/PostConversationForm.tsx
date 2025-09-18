import { useState, useEffect } from 'react';
import { ConfirmationModal } from './ConfirmationModal';
import { updateConversationFeedback } from '../services/conversation';

interface PostConversationFormProps {
  onTranscriptRequest: (email: string) => void;
  onClose: () => void;
  onSkip: () => void;
  isSubmitting: boolean;
  conversationId: string;
  visitorEmail?: string; // Add optional visitor email prop
}

interface FeedbackData {
  rating: number;
  comment: string;
  agentRating?: number;
  botRating?: number;
  category: 'AGENT' | 'BOT' | 'OVERALL';
}

export function PostConversationForm({
  onTranscriptRequest,
  onClose,
  onSkip,
  isSubmitting,
  conversationId,
  visitorEmail = '', // Destructure with default value
}: PostConversationFormProps) {
  const [feedback, setFeedback] = useState<FeedbackData>({
    rating: 0,
    comment: '',
    category: 'OVERALL',
  });
  const [transcriptEmail, setTranscriptEmail] = useState(visitorEmail || '');
  const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false);

  useEffect(() => {
    if (visitorEmail && !transcriptEmail) {
      setTranscriptEmail(visitorEmail);
    }
    // }, [visitorEmail, transcriptEmail]);
  }, []);

  const isFeedbackValid =
    feedback.rating > 0 &&
    feedback.comment.trim().length > 0 &&
    feedback.category;

  const isTranscriptValid = transcriptEmail.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFeedbackValid) {
      alert('Please provide rating, category, and comment before submitting.');
      return;
    }

    setShowSubmitConfirmation(true);
  };

  const handleConfirmSubmit = () => {
    setShowSubmitConfirmation(false);

    const feedbackPayload = {
      rating: feedback.rating,
      prefer:
        feedback.category === 'AGENT'
          ? 'AGENT'
          : feedback.category === 'BOT'
            ? 'BOT'
            : 'OVERALL',
      feedback: feedback.comment,
    } as const;

    updateConversationFeedback(conversationId, feedbackPayload);

    if (isTranscriptValid) {
      onTranscriptRequest(transcriptEmail);
    }

    // Clear form & close
    setFeedback({ rating: 0, comment: '', category: 'OVERALL' });
    setTranscriptEmail('');
    onSkip();
  };

  const handleCancelSubmit = () => {
    setShowSubmitConfirmation(false);
  };

  const getConfirmationMessage = () => {
    if (isFeedbackValid && isTranscriptValid) {
      return 'Submit your feedback and request conversation transcript?';
    } else if (isFeedbackValid) {
      return 'Submit your feedback about the conversation?';
    } else if (isTranscriptValid) {
      return `Send conversation transcript to ${transcriptEmail}?`;
    }
    return 'Submit your information?';
  };

  return (
    <div className='widget-conversation-layer'>
      <div className='widget-header'>
        <div className='widget-header-info'>
          <div className='widget-avatar'>
            <svg width='20' height='20' viewBox='0 0 24 24' fill='currentColor'>
              <path d='M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H5C3.89 1 3 1.89 3 3V21C3 22.1 3.89 23 5 23H11V21H5V3H14V8H21V9Z' />
            </svg>
          </div>
          <div className='widget-header-text'>
            <h3 className='conversation-layer-title'>Conversation Complete</h3>
            <p className='conversation-layer-subtitle'>
              Help us improve or get your transcript
            </p>
          </div>
        </div>

        <div className='widget-header-actions'>
          <button
            className='widget-close-button'
            onClick={onClose}
            aria-label='Close'
          >
            <svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
              <path d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z' />
            </svg>
          </button>
        </div>
      </div>

      <div className='conversation-layer-content'>
        <form className='conversation-layer-form' onSubmit={handleSubmit}>
          {/* Feedback Section */}
          <div className='conversation-layer-field'>
            <label className='conversation-layer-label'>
              Rate your experience
            </label>
            <div className='rating-stars'>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type='button'
                  className={`star ${feedback.rating >= star ? 'filled' : ''}`}
                  onClick={() =>
                    setFeedback((prev) => ({ ...prev, rating: star }))
                  }
                >
                  ⭐
                </button>
              ))}
            </div>
          </div>

          <div className='conversation-layer-field'>
            <label className='conversation-layer-label'>
              What did you interact with?
            </label>
            <div className='radio-group'>
              {(['AGENT', 'BOT', 'OVERALL'] as const).map((cat) => (
                <label key={cat} className='radio-option'>
                  <input
                    type='radio'
                    name='category'
                    value={cat}
                    checked={feedback.category === cat}
                    onChange={(e) =>
                      setFeedback((prev) => ({
                        ...prev,
                        category: e.target.value as FeedbackData['category'],
                      }))
                    }
                  />
                  {cat === 'AGENT'
                    ? 'Human Agent'
                    : cat === 'BOT'
                      ? 'AI Bot'
                      : 'Overall Experience'}
                </label>
              ))}
            </div>
          </div>

          <div className='conversation-layer-field'>
            <label className='conversation-layer-label'>
              Additional Comments
            </label>
            <textarea
              className='conversation-layer-textarea'
              placeholder='Share your thoughts...'
              value={feedback.comment}
              onChange={(e) =>
                setFeedback((prev) => ({ ...prev, comment: e.target.value }))
              }
              rows={3}
            />
          </div>

          {/* Transcript Section */}
          <div className='conversation-layer-field'>
            <label className='conversation-layer-label'>
              Email Address for Transcript
            </label>
            <input
              type='email'
              className='conversation-layer-input'
              placeholder='your@email.com'
              value={transcriptEmail}
              onChange={(e) => setTranscriptEmail(e.target.value)}
            />
            <small className='field-help'>
              We'll send you a complete transcript of this conversation
            </small>
          </div>

          <div className='flex gap-3 mt-4'>
            <button
              type='submit'
              className='conversation-layer-button flex-1'
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className='conversation-layer-spinner'></div>
              ) : (
                'Submit'
              )}
            </button>
            <button
              type='button'
              className='conversation-layer-skip'
              onClick={() => {
                // Skip: clear & close
                setFeedback({ rating: 0, comment: '', category: 'OVERALL' });
                setTranscriptEmail('');
                onSkip();
              }}
              disabled={isSubmitting}
            >
              Skip
            </button>
          </div>
        </form>

        <div className='conversation-layer-footer'>
          <span>
            Thank you for using our service. Your feedback helps us improve.
          </span>
        </div>
      </div>

      <ConfirmationModal
        isOpen={showSubmitConfirmation}
        title='Confirm Submission'
        message={getConfirmationMessage()}
        confirmText='Yes, Submit'
        cancelText='Review Again'
        onConfirm={handleConfirmSubmit}
        onCancel={handleCancelSubmit}
      />
    </div>
  );
}
