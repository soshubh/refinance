import { TESTIMONIALS } from "../../lib/published-stories.mjs";
import "./published-stories-card.css";
export default function PublishedStoriesCard({ card, onSend, disabled }) {
  if (!card.testimonials) return null;
  return (
    <>
      <div
        className="published-story-track"
        role="region"
        aria-label="Testimonials, scroll horizontally"
        tabIndex={0}
      >
        {TESTIMONIALS.map((review) => (
          <article key={review.name}>
            <h4>{review.name}</h4>
            <p>{review.summary}</p>
            <small>Review summary · published on GradRight</small>
          </article>
        ))}
      </div>
      {onSend && (
        <div
          className="chat-suggestions published-story-actions"
          aria-label="What would you like to do next?"
        >
          {["Explore refinancing", "Check my eligibility", "Book a call"].map(
            (label) => (
              <button
                key={label}
                disabled={disabled}
                onClick={() => onSend(label)}
              >
                {label}
              </button>
            ),
          )}
        </div>
      )}
    </>
  );
}
