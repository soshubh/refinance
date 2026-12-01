"use client";
export default function PathwayResponseCard({ profile, onSend, disabled }) {
  const currency = ["INR", "USD"].includes(profile?.currency)
    ? profile.currency
    : null;
  const options = [
    {
      id: "existing",
      title: currency ? `Refinance in ${currency}` : "Keep your loan currency",
      description:
        "Compare a new rate and repayment term without switching currencies.",
      tags: ["Rate & fees", "Monthly payments"],
      question:
        "Help me explore refinancing in my existing loan currency. What information do you still need?",
    },
    {
      id: "cross-border",
      title: "Explore a currency switch",
      description:
        "Review cross-border options alongside exchange-rate costs and repayment risk.",
      tags: ["Residency requirements", "Currency risk"],
      question:
        "Could a cross-border refinance suit my situation? Explain the requirements and currency risks without assuming lender eligibility.",
    },
  ];
  return (
    <section
      className="conversation-card pathway-response-card"
      aria-label="Refinancing pathways"
    >
      <header className="response-card-header">
        <div>
          <h2>Choose a direction to explore</h2>
          <p className="conversation-card-note">
            We’ll work through the details together.
          </p>
        </div>
      </header>
      <div className="pathway-options">
        {options.map((option) => (
          <button
            key={option.id}
            className="pathway-option"
            disabled={disabled}
            onClick={() => onSend(option.question)}
          >
            <div className="pathway-option-title">
              <h3>{option.title}</h3>
              <span aria-hidden="true">↗</span>
            </div>
            <p>{option.description}</p>
            <div className="pathway-tags">
              {option.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </button>
        ))}
      </div>
      <p className="conversation-card-note response-card-footer">
        Exploration only. Lender eligibility and offers still need to be
        checked.
      </p>
    </section>
  );
}
