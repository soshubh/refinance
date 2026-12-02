import { CASE_STUDIES, TESTIMONIALS } from "../../lib/published-stories.mjs";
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
      {card.cases && (
        <div
          className="published-story-track"
          role="region"
          aria-label="Published refinancing case studies"
          tabIndex={0}
        >
          {CASE_STUDIES.map((story) => (
            <article key={story.href}>
              <h4>{story.title}</h4>
              <p>Explore this borrower’s refinancing journey.</p>
              <a href={story.href} target="_blank" rel="noreferrer">
                Read case study
              </a>
            </article>
          ))}
        </div>
      )}
      {onSend && (
        <div
          className="chat-suggestions published-story-actions"
          aria-label="What would you like to do next?"
        >
          {(
            card.actions || [
              "View profiles similar to mine",
              "Check my eligibility",
              "Calculate my savings",
              "Book a call",
            ]
          ).map((label) => (
            <button
              key={label}
              disabled={disabled}
              onClick={() => onSend(label)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
