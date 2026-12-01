"use client";
import { useState } from "react";
import { compare, SAMPLE_LOAN } from "../../lib/refinance-prototype.mjs";
const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
function Card({ title, description, children }) {
  return (
    <section className="conversation-card extra-card">
      <h2>{title}</h2>
      {description && <p className="conversation-card-note">{description}</p>}
      {children}
    </section>
  );
}
function Action({ children, onClick, disabled }) {
  return (
    <button className="extra-action" disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
export function QuickAnswerChoices({ onAction }) {
  const [answer, setAnswer] = useState("");
  return (
    <Card
      title="What would you like to improve?"
      description="Choose what matters most to you."
    >
      <div className="extra-choices">
        {[
          "Lower monthly payments",
          "Save on total interest",
          "Repay sooner",
          "Not sure yet",
        ].map((option) => (
          <button
            key={option}
            aria-pressed={answer === option}
            onClick={() => {
              setAnswer(option);
              onAction?.(option);
            }}
          >
            {option}
          </button>
        ))}
      </div>
      {answer && (
        <p className="extra-feedback" role="status">
          Selected: {answer}
        </p>
      )}
    </Card>
  );
}
export function MissingDetailsPrompt({ onAction }) {
  const [value, setValue] = useState(""),
    [sent, setSent] = useState(false);
  return (
    <Card title="How long is left on your loan?">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSent(true);
          onAction?.(`${value} months remaining`);
        }}
      >
        <label className="extra-input-label" htmlFor="remaining-term">
          Remaining tenure
        </label>
        <div className="extra-unit-input">
          <input
            id="remaining-term"
            type="number"
            min="1"
            max="600"
            step="1"
            required
            placeholder="e.g. 84"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setSent(false);
            }}
          />
          <span>months</span>
        </div>
        <div className="extra-footer">
          <button className="extra-action" type="submit" disabled={!value}>
            Confirm →
          </button>
          <button
            className="extra-text-action"
            type="button"
            onClick={() =>
              onAction?.("I don’t know my remaining tenure. Help me find it.")
            }
          >
            I’m not sure
          </button>
        </div>
        {sent && (
          <p role="status" className="extra-feedback">
            Saved: {value} months
          </p>
        )}
      </form>
    </Card>
  );
}
export function DocumentReview({ onAction }) {
  const [values, setValues] = useState({
    lender: "Example lender",
    balance: "38000",
    rate: "12",
    months: "",
  });
  const [editing, setEditing] = useState(false),
    [confirmed, setConfirmed] = useState(false);
  return (
    <Card
      title="Review the statement details"
      description="Sample extracted values · confirm before using them."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setConfirmed(true);
          setEditing(false);
          onAction?.("Statement details confirmed in the component preview.");
        }}
      >
        <div className="extra-document-label">
          <span aria-hidden="true">▤</span>
          <span>loan-statement.pdf</span>
          <span className="response-card-tag">Needs confirmation</span>
        </div>
        <dl className="extra-review-fields">
          {[
            ["lender", "Lender", "text"],
            ["balance", "Outstanding balance (USD)", "number"],
            ["rate", "Interest rate (%)", "number"],
            ["months", "Remaining months", "number"],
          ].map(([key, label, type]) => (
            <div key={key}>
              <dt>
                <label htmlFor={`review-${key}`}>{label}</label>
              </dt>
              <dd>
                {editing || !values[key] ? (
                  <input
                    id={`review-${key}`}
                    aria-label={label}
                    type={type}
                    value={values[key]}
                    onChange={(event) => {
                      setValues((current) => ({
                        ...current,
                        [key]: event.target.value,
                      }));
                      setConfirmed(false);
                    }}
                    required
                    min={key === "rate" ? "0" : "1"}
                    max={
                      key === "rate"
                        ? "50"
                        : key === "months"
                          ? "600"
                          : undefined
                    }
                    step={key === "months" ? "1" : "any"}
                    placeholder={
                      key === "months" ? "Not found — add months" : ""
                    }
                  />
                ) : (
                  values[key]
                )}
              </dd>
            </div>
          ))}
        </dl>
        <p className="conversation-card-note">
          Remaining tenure wasn’t found in this sample. Add it above.
        </p>
        <div className="extra-footer">
          <button className="extra-action" disabled={confirmed}>
            {confirmed ? "Confirmed ✓" : "Confirm details →"}
          </button>
          <button
            className="extra-text-action"
            type="button"
            onClick={() => {
              setEditing(!editing);
              setConfirmed(false);
            }}
          >
            {editing ? "Finish editing" : "Correct values"}
          </button>
        </div>
      </form>
    </Card>
  );
}
export function LoanComparison({ onAction }) {
  const [selected, setSelected] = useState("");
  const scenarios = [
    { id: "balanced", name: "Balanced term", rate: 8, months: 84, fee: 300 },
    { id: "faster", name: "Faster payoff", rate: 7.5, months: 60, fee: 300 },
  ];
  return (
    <Card
      title="Compare your repayment options"
      description="Illustrative scenarios in USD, not lender offers."
    >
      <div className="extra-comparison-options">
        {scenarios.map((option) => {
          const result = compare(
            [SAMPLE_LOAN],
            option.rate,
            option.months,
            option.fee,
          );
          return (
            <button
              key={option.id}
              aria-pressed={selected === option.id}
              onClick={() => {
                setSelected(option.id);
                onAction?.(
                  `Explore the ${option.name.toLowerCase()} scenario.`,
                );
              }}
            >
              <span>{option.name}</span>
              <strong>
                {money(result.nextMonthly)}
                <small> / month</small>
              </strong>
              <p>
                {option.rate}% · {option.months} months
              </p>
              <dl>
                <div>
                  <dt>Total repayment</dt>
                  <dd>{money(result.newTotal)}</dd>
                </div>
                <div>
                  <dt>Net savings</dt>
                  <dd>{money(result.saving)}</dd>
                </div>
              </dl>
              <span className="extra-option-action">
                {selected === option.id ? "Selected ✓" : "Explore scenario →"}
              </span>
            </button>
          );
        })}
      </div>
      <p className="conversation-card-note">
        Includes a $300 fee. Compares a $38,000 balance at 12% with 84 months
        remaining.
      </p>
    </Card>
  );
}
export function LenderOptionCard({ onAction }) {
  const [open, setOpen] = useState(false);
  return (
    <Card
      title="Example lender"
      description="Sample lender card · no live offer or eligibility result."
    >
      <div className="extra-lender-heading">
        <span className="response-card-tag">Requirements to check</span>
        <span>USD refinancing</span>
      </div>
      <div className="extra-lender-terms">
        <div>
          <span>Rate / APR</span>
          <strong>Awaiting quote</strong>
        </div>
        <div>
          <span>Available term</span>
          <strong>To be confirmed</strong>
        </div>
      </div>
      <p className="extra-body-copy">
        A lender option belongs here only after its current criteria have been
        checked against your confirmed profile.
      </p>
      <button
        className="extra-text-action"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "Hide requirements ↑" : "View requirements ↓"}
      </button>
      {open && (
        <ul className="extra-list">
          <li>Residency and work-authorisation acceptance</li>
          <li>Income, credit and repayment history</li>
          <li>Loan type, balance and co-signer conditions</li>
        </ul>
      )}
      <div className="extra-footer">
        <Action
          onClick={() =>
            onAction?.(
              "Help me check the lender requirements before continuing.",
            )
          }
        >
          Check requirements →
        </Action>
      </div>
    </Card>
  );
}
export function NextStepCard({ onAction }) {
  return (
    <Card
      title="Your next step"
      description="Confirm the exact amount needed to close your current loan."
    >
      <div className="extra-next-step">
        <span className="extra-step-icon" aria-hidden="true">
          ↗
        </span>
        <div>
          <h3>Request a current payoff letter</h3>
          <p>
            It should include the payoff amount and the date the quote expires.
          </p>
        </div>
      </div>
      <div className="extra-footer">
        <Action
          onClick={() =>
            onAction?.("I have my payoff letter and want to attach it.")
          }
        >
          I have this document →
        </Action>
        <button
          className="extra-text-action"
          onClick={() =>
            onAction?.("How do I request a payoff letter from my lender?")
          }
        >
          How do I get it?
        </button>
      </div>
    </Card>
  );
}
const STEPS = [
  "Details received",
  "Document review",
  "Lender assessment",
  "Offer review",
];
export function ApplicationStatus({ onAction, step = 1 }) {
  return (
    <Card
      title="Application progress"
      description="Sample tracking state · no application has been submitted."
    >
      <ol className="extra-status-list">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={
              index < step ? "complete" : index === step ? "current" : ""
            }
            aria-current={index === step ? "step" : undefined}
          >
            <span aria-hidden="true">{index < step ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 12 4 4 8-9" /></svg> : index === step ? <i /> : null}</span>
            <div>
              <strong>{label}</strong>
              {index === step && (
                <p>
                  {step === 1
                    ? "A current payoff letter is needed."
                    : "This is the active review stage."}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="extra-footer">
        <Action
          onClick={() => onAction?.("What is outstanding on my application?")}
        >
          View outstanding items →
        </Action>
      </div>
    </Card>
  );
}
export function AdvisorHandoff({ onAction }) {
  const [requested, setRequested] = useState(false),
    [share, setShare] = useState(false);
  return (
    <Card
      title="Talk it through with an advisor"
      description="Get help with a complex question or your next step."
    >
      <div className="extra-next-step">
        <span className="extra-step-icon" aria-hidden="true">
          ♧
        </span>
        <div>
          <h3>Continue with your context</h3>
          <p>You can choose to include a summary of this conversation.</p>
        </div>
      </div>
      <label className="extra-consent">
        <input
          type="checkbox"
          checked={share}
          onChange={(event) => setShare(event.target.checked)}
        />
        Include my conversation summary
      </label>
      <div className="extra-footer">
        <Action
          disabled={requested}
          onClick={() => {
            setRequested(true);
            onAction?.(
              `Advisor request preview selected${share ? " with a conversation summary" : ""}. Nothing was sent.`,
            );
          }}
        >
          {requested ? "Request previewed ✓" : "Request a conversation →"}
        </Action>
      </div>
      {requested && (
        <p className="conversation-card-note" role="status">
          Advisor booking isn’t connected. No request has been sent.
        </p>
      )}
    </Card>
  );
}
export function ConversationStates() {
  const [state, setState] = useState("loading");
  return (
    <Card
      title="Conversation states"
      description="Loading, retry, file progress and processing feedback."
    >
      <label className="extra-preview-selector">
        Preview state
        <select
          value={state}
          onChange={(event) => setState(event.target.value)}
        >
          <option value="loading">Thinking</option>
          <option value="retry">Connection error</option>
          <option value="uploading">Upload progress</option>
          <option value="failed">Document processing failed</option>
          <option value="complete">File received</option>
        </select>
      </label>
      <div className="extra-state-preview" aria-live="polite">
        {state === "loading" && (
          <p className="extra-loading">
            Thinking<span aria-hidden="true">…</span>
          </p>
        )}
        {state === "retry" && (
          <>
            <h3>Couldn’t get a response</h3>
            <p>Your message is still here.</p>
            <Action onClick={() => setState("loading")}>Retry →</Action>
          </>
        )}
        {state === "uploading" && (
          <>
            <div className="extra-progress-label">
              <span>loan-statement.pdf</span>
              <span>65%</span>
            </div>
            <progress
              value="65"
              max="100"
              aria-label="Sample upload progress"
            />
            <button
              className="extra-text-action"
              onClick={() => setState("complete")}
            >
              Complete preview →
            </button>
          </>
        )}
        {state === "failed" && (
          <>
            <h3>We couldn’t read this document</h3>
            <p>Try a clearer copy or confirm the details in chat.</p>
            <Action onClick={() => setState("uploading")}>
              Try another file →
            </Action>
          </>
        )}
        {state === "complete" && (
          <>
            <h3>File received ✓</h3>
            <p>Ready for review. This is a visual state preview.</p>
          </>
        )}
      </div>
    </Card>
  );
}
