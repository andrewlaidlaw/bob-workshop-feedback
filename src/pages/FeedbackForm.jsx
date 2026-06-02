import React, { useState } from 'react';
import {
  Grid,
  Column,
  Form,
  TextArea,
  Button,
  InlineNotification,
  Theme,
} from '@carbon/react';
import { Star, StarFilled } from '@carbon/icons-react';
import './FeedbackForm.scss';

function FeedbackForm() {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const ratingLabels = {
    1: 'Poor',
    2: 'Fair',
    3: 'Good',
    4: 'Very Good',
    5: 'Excellent',
  };

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      setNotification({
        kind: 'error',
        title: 'Rating required',
        subtitle: 'Please select a rating before submitting',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setNotification({
          kind: 'success',
          title: 'Thank you!',
          subtitle: 'Your feedback has been submitted successfully',
        });
        setRating(0);
        setComment('');
        setTimeout(() => setNotification(null), 5000);
      } else {
        setNotification({
          kind: 'error',
          title: 'Submission failed',
          subtitle: data.error || 'Failed to submit feedback',
        });
      }
    } catch (error) {
      setNotification({
        kind: 'error',
        title: 'Network error',
        subtitle: 'Please check your connection and try again',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayRating = hoveredRating || rating;

  return (
    <Theme theme="g10">
      <div className="feedback-page">
        <Grid className="feedback-container">
          <Column sm={4} md={8} lg={{ span: 8, offset: 4 }}>
            <div className="feedback-card">
              <div className="feedback-header">
                <h1>Bob Workshop Feedback</h1>
                <p>i-UG i-Power Event</p>
              </div>

              {!isOnline && (
                <InlineNotification
                  kind="warning"
                  title="You appear to be offline"
                  subtitle="Please check your connection"
                  lowContrast
                  hideCloseButton
                />
              )}

              {notification && (
                <InlineNotification
                  kind={notification.kind}
                  title={notification.title}
                  subtitle={notification.subtitle}
                  lowContrast
                  onCloseButtonClick={() => setNotification(null)}
                />
              )}

              <Form onSubmit={handleSubmit}>
                <div className="form-section">
                  <label className="rating-label">
                    How would you rate this workshop?
                  </label>
                  <div className="star-rating">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        className="star-button"
                        onClick={() => setRating(value)}
                        onMouseEnter={() => setHoveredRating(value)}
                        onMouseLeave={() => setHoveredRating(0)}
                        aria-label={`Rate ${value} stars`}
                      >
                        {value <= displayRating ? (
                          <StarFilled size={48} />
                        ) : (
                          <Star size={48} />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="rating-text">
                    {displayRating > 0
                      ? ratingLabels[displayRating]
                      : 'Click a star to rate'}
                  </div>
                </div>

                <div className="form-section">
                  <TextArea
                    id="comment"
                    labelText="Additional Comments (Optional)"
                    placeholder="Share your thoughts about the workshop..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    maxCount={500}
                    enableCounter
                    rows={4}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting || rating === 0}
                  className="submit-button"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                </Button>
              </Form>
            </div>
          </Column>
        </Grid>
      </div>
    </Theme>
  );
}

export default FeedbackForm;

// Made with Bob
