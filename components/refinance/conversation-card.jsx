"use client";
import SavingsCalculator from "./savings-calculator";
import ContactLoginCard from "./contact-login-card";
import JourneyForm from "./journey-form";
import SimilarProfilesCard from "./similar-profiles-card";
import PublishedStoriesCard from "./published-stories-card";
import ProfileSummaryCard from "./profile-summary-card";
import PathwayResponseCard from "./pathway-response-card";
import { useState } from "react";
import { CHECKLIST_UPLOAD_TYPES } from "../../lib/document-upload.mjs";
import DocumentUploadCard from "./document-upload-card";
import { documentChecklist } from "../../lib/refinance-prototype.mjs";
const money = (value, currency) =>
  new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
export default function ConversationCard({
  card,
  onSend,
  disabled,
  onSubmitGroup,
  onContinueSavings,
  active,
}) {
  if (!card) return null;
  if (card.type === "contact-login")
    return <ContactLoginCard card={card} onSend={onSend} active={active} />;
  if (card.type === "journey-form")
    return (
      <JourneyForm card={card} onSubmitGroup={onSubmitGroup} active={active} />
    );
  if (card.type === "calculator")
    return (
      <SavingsCalculator
        profile={card.profile}
        onSend={onSend}
        onContinue={onContinueSavings}
        active={active}
      />
    );
  if (card.type === "review-status")
    return (
      <section className="conversation-card">
        <h2>Lender review pending</h2>
        <p>
          No offers have been issued yet. Your lender will confirm eligibility,
          rates and terms after reviewing your details and documents.
        </p>
      </section>
    );
  if (card.type === "similar-profiles")
    return <SimilarProfilesCard card={card} />;
  if (card.type === "published-stories")
    return (
      <PublishedStoriesCard card={card} onSend={onSend} disabled={disabled} />
    );
  if (card.type === "upload")
    return (
      <DocumentUploadCard
        documentType={card.documentType}
        completedFiles={card.completedFiles}
        onSend={onSend}
        disabled={disabled}
      />
    );
  if (card.type === "summary")
    return (
      <ProfileSummaryCard
        profile={card.profile}
        onSend={onSend}
        disabled={disabled}
      />
    );
  if (card.type === "savings") {
    const { result, currency, scenario } = card;
    return (
      <section
        className="conversation-card"
        aria-label="Estimated refinancing comparison"
      >
        <h2>Your what-if comparison</h2>
        <p className="conversation-card-note">
          {scenario.rate}% · {scenario.months} months ·{" "}
          {money(scenario.fee, currency)} upfront fees
        </p>
        <div className="conversation-saving">
          <span>
            Estimated {result.saving >= 0 ? "net savings" : "additional cost"}
          </span>
          <strong>{money(Math.abs(result.saving), currency)}</strong>
        </div>
        <dl>
          <div>
            <dt>Current monthly payment</dt>
            <dd>{money(result.currentMonthly, currency)}</dd>
          </div>
          <div>
            <dt>New monthly payment</dt>
            <dd>{money(result.nextMonthly, currency)}</dd>
          </div>
          <div>
            <dt>Current remaining repayment</dt>
            <dd>{money(result.currentTotal, currency)}</dd>
          </div>
          <div>
            <dt>New repayment including fees</dt>
            <dd>{money(result.newTotal, currency)}</dd>
          </div>
        </dl>
        <p className="conversation-card-note">
          Estimate from the details you provided, not a lender quote. Assumes
          level monthly payments and constant rates; excludes accrued interest
          and closure costs not supplied in this conversation. A lower monthly
          payment can still mean higher total repayment.
        </p>
        <div className="conversation-card-actions">
          <button
            disabled={disabled}
            onClick={() =>
              onSend("Help me compare a different rate or repayment term.")
            }
          >
            Try another scenario →
          </button>
          <button
            disabled={disabled}
            onClick={() =>
              onSend("What refinancing pathways should I explore next?")
            }
          >
            Explore next steps →
          </button>
          <button
            disabled={disabled}
            onClick={() =>
              onSend("Which documents should I prepare based on my profile?")
            }
          >
            Prepare documents
          </button>
        </div>
      </section>
    );
  }
  if (card.type === "documents")
    return (
      <DocumentChecklistResponse
        profile={card.profile}
        attachedDocuments={card.attachedDocuments}
        onSend={onSend}
        disabled={disabled}
      />
    );
  if (card.type === "pathways")
    return (
      <PathwayResponseCard
        profile={card.profile}
        onSend={onSend}
        disabled={disabled}
      />
    );
  return null;
}

function DocumentChecklistResponse({
  profile,
  onSend,
  disabled,
  attachedDocuments = [],
}) {
  const [active, setActive] = useState(null);
  const [attached, setAttached] = useState(attachedDocuments);
  return (
    <section
      className="conversation-card document-response-card"
      aria-label="Your document checklist"
    >
      <header className="response-card-header">
        <div>
          <h2>Your document checklist</h2>
          <p className="conversation-card-note">
            {attached.includes("statement")
              ? "Your loan statement is attached. Add the remaining documents when ready."
              : "Start with your latest loan statement."}
          </p>
        </div>
        <span className="response-card-tag">Based on your profile</span>
      </header>
      <ul className="document-request-list">
        {documentChecklist(profile).map((doc) => (
          <li key={doc.id}>
            <div className="document-request-row">
              <span
                className={`document-request-icon${attached.includes(doc.id) ? " is-attached" : ""}`}
                aria-hidden="true"
              >
                {attached.includes(doc.id) ? (
                  "✓"
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5" />
                  </svg>
                )}
              </span>
              <div className="document-request-copy">
                <strong>{doc.name}</strong>
                <p>
                  {attached.includes(doc.id)
                    ? "Attached in chat · awaiting review"
                    : doc.reason}
                </p>
              </div>
              <button
                className="document-request-action"
                disabled={disabled}
                aria-expanded={active === doc.id}
                onClick={() => setActive(active === doc.id ? null : doc.id)}
              >
                {active === doc.id
                  ? "Close"
                  : attached.includes(doc.id)
                    ? "Replace"
                    : "Attach"}
              </button>
            </div>
            {active === doc.id && (
              <DocumentUploadCard
                key={doc.id}
                documentType={
                  profile.employment === "Self-employed" && doc.id === "income"
                    ? "tax_return"
                    : CHECKLIST_UPLOAD_TYPES[doc.id] || "other"
                }
                onSend={onSend}
                disabled={disabled}
                onAttached={() => {
                  setAttached((current) => [...new Set([...current, doc.id])]);
                  setActive(null);
                }}
              />
            )}
          </li>
        ))}
      </ul>
      <p className="conversation-card-note response-card-footer">
        Final requirements depend on your selected lender. Attached files are
        not yet verified.
      </p>
    </section>
  );
}
