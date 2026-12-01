"use client";
import { useState } from "react";
import DocumentGroups from "./document-groups";
import { documentGroups, findDocument } from "../lib/document-groups.mjs";
import { documentChecklist } from "../lib/refinance-prototype.mjs";
import "./chat-dashboard.css";

const services = [
  [
    "Online Certifications",
    "Find a learning pathway that fits your goals.",
    "education",
  ],
  ["Undergraduate", "Explore universities and your next steps.", "university"],
  ["Health Insurance", "Explore cover for your study journey.", "insurance"],
  ["Education Loans", "Explore funding for your education.", "loans"],
  ["Refinance Loans", "Explore your repayment options.", "refinance"],
];
function Section({ title, action, children }) {
  return (
    <section className="dashboard-workspace-section">
      <header>
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}
export default function ChatDashboard({
  documents = [],
  onUpload,
  onReplace,
  onDelete,
  profile,
  messages,
  bookings = [],
  sampleDocuments = [],
  onConversation,
  onDocuments,
  onSend,
}) {
  const [toast, setToast] = useState(false);
  const files = [
    ...sampleDocuments,
    ...messages
      .flatMap((message) => message.attachments || [])
      .map((item) => (item.file || item).name),
  ];
  const checklist = documentChecklist(profile);
  const details = [
    ["Goal", profile.goal],
    ["Lender", profile.lender],
    [
      "Loan balance",
      profile.balance
        ? new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: profile.currency || "USD",
            maximumFractionDigits: 0,
          }).format(profile.balance)
        : null,
    ],
    ["Current interest", profile.rate != null ? `${profile.rate}%` : null],
    ["Employment", profile.employment],
  ].filter(([, value]) => value);
  const employmentDone = Boolean(
    profile.employment && profile.employer && profile.income,
  );
  const loanDone = Boolean(
    profile.lender &&
    Number(profile.balance) > 0 &&
    Number(profile.rate) >= 0 &&
    Number(profile.months) > 0,
  );
  const progress = [
    [
      "Eligibility check",
      profile.eligibilityChecked === true,
      profile.eligibilityChecked
        ? "Check completed"
        : "Pending eligibility check",
      () => onSend("Help me check my refinancing eligibility."),
    ],
    [
      "Employment details",
      employmentDone,
      employmentDone ? "Details received" : "Employment details incomplete",
      onConversation,
    ],
    [
      "Current loan details",
      loanDone,
      loanDone ? "Details received" : "Current loan details incomplete",
      onConversation,
    ],
    [
      "Offers unlocked",
      Boolean(profile.offers?.length),
      profile.offers?.length
        ? `${profile.offers.length} offers available`
        : "No offers unlocked yet",
      () => onSend("Help me explore refinancing offers."),
    ],
  ];
  const requiredDocuments = documentGroups(profile).flatMap(
    (group) => group.items,
  );
  const uploadedCount = requiredDocuments.filter((item) =>
    findDocument(documents, item),
  ).length;
  return (
    <section
      className="workspace-dashboard refinance-dashboard"
      aria-labelledby="workspace-dashboard-title"
    >
      <header className="workspace-dashboard-heading">
        <h1 id="workspace-dashboard-title">Dashboard</h1>
      </header>
      <div className="workspace-dashboard-body">
        <div className="refinance-dashboard-inner">
          <div className="dashboard-greeting">
            <div>
              <h2>
                {profile.name
                  ? `Hi, ${profile.name.split(" ")[0]}`
                  : "Welcome back"}
              </h2>
              <p>Let’s catch up on your progress so far.</p>
            </div>
            <svg
              viewBox="0 0 80 80"
              fill="none"
              stroke="currentColor"
              aria-hidden="true"
            >
              <ellipse cx="40" cy="40" rx="34" ry="17" />
              <ellipse
                cx="40"
                cy="40"
                rx="34"
                ry="17"
                transform="rotate(60 40 40)"
              />
              <ellipse
                cx="40"
                cy="40"
                rx="34"
                ry="17"
                transform="rotate(120 40 40)"
              />
            </svg>
          </div>
          <Section title="Profile details">
            <dl className="dashboard-grouped-list">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              {!details.length && (
                <div>
                  <dt>Your profile</dt>
                  <dd>Start a conversation to add your details.</dd>
                </div>
              )}
            </dl>
          </Section>
          <Section title="My progress">
            <div className="dashboard-progress-list">
              {progress.map(([title, complete, description, action], index) => {
                const fields = [
                  [
                    ["Citizenship", profile.citizenship],
                    ["Residence", profile.residence],
                    ["Visa / residency", profile.visa],
                    ["Credit profile", profile.credit],
                  ],
                  [
                    ["Employment status", profile.employment],
                    ["Employer", profile.employer],
                    [
                      "Income",
                      profile.income
                        ? `${profile.incomeCurrency || profile.currency || ""} ${profile.income}`
                        : null,
                    ],
                  ],
                  [
                    ["Lender", profile.lender],
                    [
                      "Balance",
                      profile.balance
                        ? `${profile.currency || "USD"} ${profile.balance}`
                        : null,
                    ],
                    [
                      "Interest rate",
                      profile.rate != null ? `${profile.rate}%` : null,
                    ],
                    [
                      "Remaining tenure",
                      profile.months ? `${profile.months} months` : null,
                    ],
                    ["Rate type", profile.interestType],
                  ],
                  [],
                ][index];
                return (
                  <details
                    key={title}
                    className="dashboard-documents-tracker dashboard-progress-item"
                  >
                    <summary>
                      <span
                        className={`tracker-check${complete ? " is-complete" : ""}`}
                        aria-label={complete ? "Complete" : "Pending"}
                      >
                        {complete ? "✓" : "○"}
                      </span>
                      <span>
                        <strong>{title}</strong>
                        <small>{description}</small>
                      </span>
                      <span
                        className="dashboard-tracker-chevron"
                        aria-hidden="true"
                      >
                        ⌄
                      </span>
                    </summary>
                    <div className="dashboard-tracker-content">
                      {fields.length > 0 && (
                        <dl className="dashboard-grouped-list">
                          {fields.map(([label, value]) => (
                            <div key={label}>
                              <dt>{label}</dt>
                              <dd>{value || "Not provided"}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      {index === 0 && (
                        <p>
                          {complete
                            ? "Eligibility check recorded as complete."
                            : "Eligibility has not been confirmed. Your captured details are shown above."}
                        </p>
                      )}
                      {index === 3 && (
                        <p>
                          {profile.offers?.length
                            ? `${profile.offers.length} offers recorded. Review the offer details in your conversation.`
                            : "No lender offers have been unlocked yet."}
                        </p>
                      )}
                      <button
                        className="dashboard-text-button"
                        onClick={action}
                      >
                        {index === 0
                          ? "Continue eligibility check"
                          : index === 3
                            ? "Explore offers"
                            : "Update details in chat"}{" "}
                        →
                      </button>
                    </div>
                  </details>
                );
              })}
              <details className="dashboard-documents-tracker">
                <summary>
                  <span
                    className={`tracker-check${uploadedCount === requiredDocuments.length ? " is-complete" : ""}`}
                    aria-label={
                      uploadedCount === requiredDocuments.length
                        ? "Complete"
                        : "Pending"
                    }
                  >
                    {uploadedCount === requiredDocuments.length ? "✓" : "○"}
                  </span>
                  <span>
                    <strong>Documents</strong>
                    <small>
                      {uploadedCount} of {requiredDocuments.length} uploaded
                    </small>
                  </span>
                  <span aria-hidden="true">⌄</span>
                </summary>
                <DocumentGroups
                  profile={profile}
                  documents={documents}
                  onUpload={onUpload}
                  onReplace={onReplace}
                  onDelete={onDelete}
                />
              </details>
            </div>
          </Section>
          <Section title="My offers">
            <div className="dashboard-offers-empty">
              <p>
                No offers yet. Your lender offers will appear here once
                available.
              </p>
              <button
                className="dashboard-text-button"
                onClick={() => onSend("Help me compare refinancing scenarios.")}
              >
                Explore scenarios →
              </button>
            </div>
          </Section>
          <Section
            title={`Documents · ${files.length} attached`}
            action={
              <button className="dashboard-text-button" onClick={onDocuments}>
                See all
              </button>
            }
          >
            <div className="dashboard-file-grid">
              {files.slice(0, 4).map((name, index) => (
                <button key={`${name}-${index}`} onClick={onDocuments}>
                  <span className="dashboard-file-badge">DOC</span>
                  <span>
                    <strong>{name}</strong>
                    <small>Awaiting review</small>
                  </span>
                </button>
              ))}
              {files.length === 0 && (
                <button onClick={onDocuments}>
                  <span className="dashboard-file-badge">+</span>
                  <span>
                    <strong>Upload documents</strong>
                    <small>
                      {checklist.length} document categories to prepare
                    </small>
                  </span>
                </button>
              )}
            </div>
          </Section>
          {bookings.length > 0 && (
            <Section title="Advisor bookings">
              <div className="dashboard-grouped-list">
                {bookings.map((booking) => (
                  <div key={booking.id}>
                    <strong>{booking.advisor}</strong>
                    <span>
                      {booking.time} {booking.timezone}
                    </span>
                  </div>
                ))}
              </div>
            </Section>
          )}
          <Section title="Other services">
            <div className="dashboard-service-grid">
              {services.map(([title, description, theme]) => (
                <button
                  className={`dashboard-service-${theme}`}
                  key={title}
                  onClick={() => setToast(true)}
                >
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <svg
                    viewBox="0 0 64 64"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    aria-hidden="true"
                  >
                    <path d="m5 25 27-14 27 14-27 14zM14 31v16l18 9 18-9V31M57 27v22" />
                  </svg>
                  <span aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          </Section>
        </div>
      </div>
      {toast && (
        <div
          className="workspace-toast"
          role="status"
          onAnimationEnd={() => setToast(false)}
        >
          Already exists
        </div>
      )}
    </section>
  );
}
