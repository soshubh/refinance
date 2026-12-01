"use client";
import { useRef, useState } from "react";
import {
  QuickAnswerChoices,
  DocumentReview,
  LoanComparison,
  LenderOptionCard,
  NextStepCard,
  ApplicationStatus,
  AdvisorHandoff,
} from "../../../components/refinance/conversation-extras";
import "../../../components/refinance/conversation-extras.css";
import AdvisorCards from "../../../components/refinance/advisor-cards";
import VoiceConversation from "../../../components/voice-conversation";
import ChatComposer from "../../../components/chat-composer";
import AttachmentPreview from "../../../components/attachment-preview";
import ConversationCard from "../../../components/refinance/conversation-card";
import {
  INITIAL_PROFILE,
  SAMPLE_LOAN,
} from "../../../lib/refinance-prototype.mjs";
import { DOCUMENT_REQUESTS } from "../../../lib/document-upload.mjs";
import { buildCard } from "../../../lib/chat-assistant.mjs";
import "./gallery.css";
const ITEMS = [
  ["messages", "Message bubbles"],
  ["composer", "Message input & voice"],
  ["search", "Search overlay"],
  ["summary", "Captured profile"],
  ["estimate", "Savings response"],
  ["checklist", "Document response"],
  ["upload", "Document upload"],
  ["paths", "Pathway response"],
  ["quick-answers", "Quick-answer choices"],
  ["document-review", "Document review"],
  ["loan-comparison", "Loan comparison"],
  ["lender-option", "Lender option"],
  ["next-step", "Next step"],
  ["application-status", "Application status"],
  ["advisor", "Advisor handoff"],
  ["advisor-cards", "Advisor cards"],
];
const EXAMPLE_MESSAGES = [
  {
    role: "assistant",
    text: "How many months are left on your education loan?",
  },
  { role: "user", text: "I have 84 months remaining." },
];
function Section({ id, title, description, children }) {
  return (
    <section id={id} className="gallery-section">
      <header>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>
      <div className="gallery-preview">{children}</div>
    </section>
  );
}
export default function ComponentGallery() {
  const [profile] = useState({
    ...INITIAL_PROFILE,
    university: "Example University",
    employer: "Example company",
    income: "100000",
  });
  const [loans] = useState([{ ...SAMPLE_LOAN }]);
  const [terms] = useState({ rate: "8", months: "84", fee: "300" });
  const [documentType, setDocumentType] = useState("loan_statement");
  const [activity, setActivity] = useState("");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [sent, setSent] = useState([]);
  const [query, setQuery] = useState("");
  const dialog = useRef(null);
  const announce = (text) => setActivity(text);
  const captured = {
    ...profile,
    balance: Number(loans[0].balance),
    rate: Number(loans[0].rate),
    months: Number(loans[0].months),
    currency: loans[0].currency,
    lender: loans[0].lender,
  };
  const results = query.trim()
    ? EXAMPLE_MESSAGES.filter((message) =>
        message.text.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : [];
  return (
    <main className="gallery-shell">
      <header className="gallery-top">
        <a href="/" aria-label="GradRight home">
          <img
            src="/assets/gradright.svg"
            width="150"
            height="34"
            alt="GradRight"
          />
        </a>
      </header>
      <h1 className="visually-hidden">Chat components</h1>
      <nav className="gallery-index" aria-label="Component index">
        {ITEMS.map(([id, label]) => (
          <a key={id} href={`#${id}`}>
            {label} ↘
          </a>
        ))}
      </nav>
      {activity && (
        <p className="gallery-activity" role="status">
          {activity}
        </p>
      )}
      <div className="gallery-grid">
        <Section
          id="messages"
          title="Message bubbles"
          description="Incoming replies, outgoing messages and suggested answers."
        >
          <div className="chat-messages">
            {EXAMPLE_MESSAGES.map((message, index) => (
              <article key={index} className={`chat-message ${message.role}`}>
                <p>{message.text}</p>
              </article>
            ))}
          </div>
          <div className="chat-suggestions">
            {["Lower my monthly EMI", "Compare repayment terms"].map((text) => (
              <button
                key={text}
                onClick={() => announce(`Suggested answer: ${text}`)}
              >
                {text} ↗
              </button>
            ))}
          </div>
        </Section>
        <Section
          id="composer"
          title="Message input & voice"
          description="Empty and typing states, circular send control, live dictation and speech waveform. Microphone access is requested only when you click it."
        >
          <ChatComposer
            onOpenVoice={() => setVoiceOpen(true)}
            onSend={(text, attachments) => {
              setSent((current) => [...current, { text, attachments }]);
              announce("Message added to the local preview.");
            }}
          />
          {sent.map((message, index) => (
            <article className="chat-message user" key={index}>
              <p>{message.text}</p>
              {message.attachments.map((item) => (
                <AttachmentPreview key={item.id} file={item.file} />
              ))}
            </article>
          ))}
        </Section>
        <Section
          id="search"
          title="Search overlay"
          description="Blurred backdrop, input-only empty state, clear control and matching results. Click outside or press Escape to close."
        >
          <button
            className="chat-search-toggle"
            onClick={() => {
              setQuery("");
              dialog.current.showModal();
            }}
          >
            Open search
          </button>
          <dialog
            ref={dialog}
            className={`chat-search-dialog${query.trim() ? " has-results" : ""}`}
            aria-label="Search sample messages"
            onClick={(e) => {
              if (e.target === dialog.current) dialog.current.close();
            }}
          >
            <div className="chat-search-panel">
              <div className="chat-search-field">
                <span aria-hidden="true">⌕</span>
                <label className="visually-hidden" htmlFor="gallery-search">
                  Search sample messages
                </label>
                <input
                  id="gallery-search"
                  autoFocus
                  type="search"
                  value={query}
                  placeholder="Search sample messages…"
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    className="chat-search-icon-button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                  >
                    ×
                  </button>
                )}
              </div>
              {query.trim() && (
                <div className="chat-search-results">
                  <p className="chat-search-status" role="status">
                    {results.length
                      ? `${results.length} matching messages`
                      : "No matching messages."}
                  </p>
                  <ul>
                    {results.map((message, index) => (
                      <li key={index}>
                        <button
                          onClick={() => {
                            announce(`Search result: ${message.text}`);
                            dialog.current.close();
                          }}
                        >
                          <span>
                            {message.role === "user" ? "You" : "Reply"}
                          </span>
                          <p>{message.text}</p>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </dialog>
        </Section>
        <Section
          id="summary"
          title="Captured profile"
          description="A contextual summary of details collected in conversation, with confirmation and correction actions."
        >
          <ConversationCard
            card={{ type: "summary", profile: captured }}
            onSend={announce}
          />
        </Section>
        <Section
          id="estimate"
          title="Savings response"
          description="The compact calculator result shown within an assistant reply."
        >
          <ConversationCard
            card={buildCard("savings", captured, {
              rate: Number(terms.rate),
              months: Number(terms.months),
              fee: Number(terms.fee),
            })}
            onSend={announce}
          />
        </Section>
        <Section
          id="checklist"
          title="Document response"
          description="Preparation guidance shown when the user asks what documents they need."
        >
          <ConversationCard
            card={{ type: "documents", profile }}
            onSend={announce}
          />
        </Section>
        <Section
          id="upload"
          title="Document upload"
          description="A document request within an assistant message: select or drop a file, preview, remove and attach it to the conversation."
        >
          <label className="gallery-file-label gallery-document-selector">
            Document requested
            <select
              value={documentType}
              onChange={(event) => setDocumentType(event.target.value)}
            >
              {Object.entries(DOCUMENT_REQUESTS).map(([type, request]) => (
                <option key={type} value={type}>
                  {request.title}
                </option>
              ))}
            </select>
          </label>
          <ConversationCard
            key={documentType}
            card={{ type: "upload", documentType }}
            onSend={announce}
          />
        </Section>
        <Section
          id="paths"
          title="Pathway response"
          description="A lightweight explanation of potential directions, without implying eligibility or lender offers."
        >
          <ConversationCard
            card={{ type: "pathways", profile: captured }}
            onSend={announce}
          />
        </Section>
        <Section
          id="quick-answers"
          title="Quick-answer choices"
          description="Short, selectable answers for common questions."
        >
          <QuickAnswerChoices onAction={announce} />
        </Section>
        <Section
          id="document-review"
          title="Document review"
          description="Confirm or correct extracted values and complete missing details."
        >
          <DocumentReview onAction={announce} />
        </Section>
        <Section
          id="loan-comparison"
          title="Loan comparison"
          description="Compare sample repayment scenarios side by side."
        >
          <LoanComparison onAction={announce} />
        </Section>
        <Section
          id="lender-option"
          title="Lender option"
          description="A lender presentation with terms and requirements; sample data only."
        >
          <LenderOptionCard onAction={announce} />
        </Section>
        <Section
          id="next-step"
          title="Next step"
          description="One clear action to keep the conversation moving."
        >
          <NextStepCard onAction={announce} />
        </Section>
        <Section
          id="application-status"
          title="Application status"
          description="Sample application stages and outstanding requirements."
        >
          <ApplicationStatus onAction={announce} />
        </Section>
        <Section
          id="advisor"
          title="Advisor handoff"
          description="A request flow with optional conversation-summary consent."
        >
          <AdvisorHandoff onAction={announce} />
        </Section>
        <Section
          id="advisor-cards"
          title="Advisor cards"
          description="Advisor profiles, expertise and selectable sample call times."
        >
          <AdvisorCards onAction={announce} />
        </Section>
      </div>
      {voiceOpen && (
        <VoiceConversation
          onClose={() => setVoiceOpen(false)}
          onSend={async (text) => {
            setSent((current) => [...current, { text, attachments: [] }]);
            return {
              reply:
                "This is the component preview. Your spoken words have been added below the input. Open the main chat to speak with the refinancing assistant.",
            };
          }}
        />
      )}
    </main>
  );
}
