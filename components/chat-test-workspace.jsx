"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ChatProfileSummary from "./chat-profile-summary";
import ChatDashboard from "./chat-dashboard";
import useChatDocuments from "./use-chat-documents";
import ChatDocuments from "./chat-documents";
import ChatNavigation from "./chat-navigation";
import AccountPanel from "./account-panel";
import ChatComposer from "./chat-composer";
import VoiceConversation from "./voice-conversation";
import AttachmentPreview from "./attachment-preview";
import ConversationCard from "./refinance/conversation-card";
import AdvisorCards from "./refinance/advisor-cards";
import {
  QuickAnswerChoices,
  DocumentReview,
  LoanComparison,
  LenderOptionCard,
  NextStepCard,
  ApplicationStatus,
  AdvisorHandoff,
} from "./refinance/conversation-extras";
import "./refinance/conversation-extras.css";
import {
  INITIAL_PROFILE,
  SAMPLE_LOAN,
} from "../lib/refinance-prototype.mjs";
import { buildCard } from "../lib/chat-assistant.mjs";
import "../app/chat/test/test.css";
import { isProfileRequest } from "../lib/chat-assistant.mjs";
import { testActionReply } from "../lib/test-conversation-actions.mjs";
const SAMPLE_PROFILE = {
  ...INITIAL_PROFILE,
  ...SAMPLE_LOAN,
  balance: 38000,
  rate: 12,
  months: 84,
  currency: "USD",
};
const steps = [
  {
    reply: "Hi! What would you like to improve about your education loan?",
    component: "choices",
    answer: "Lower my monthly payments.",
  },
  {
    reply: "Tell me a little about your current loan and where you live.",
    answer:
      "I’m Indian, working full-time in the US on STEM OPT. I owe $38,000 at 12%.",
  },
  {
    reply: "Got it. How many months are left on your loan?",
    answer: "84 months. Show me my profile.",
  },
  {
    reply:
      "Here’s what we’ve captured. You can confirm it or correct anything in chat.",
    card: "summary",
    answer: "That’s correct. Can I share my statement?",
  },
  {
    reply: "Attach your latest loan statement here.",
    card: "upload",
    answer: "I’ve attached my loan statement.",
  },
  {
    reply:
      "This walkthrough uses sample statement details. Review and confirm them below.",
    component: "review",
    answer: "The statement details are correct.",
  },
  {
    reply:
      "Let’s compare an illustrative 8% rate over 84 months, with a $300 fee.",
    card: "savings",
    answer: "What if I choose a shorter repayment term?",
  },
  {
    reply: "Compare the monthly payment and total repayment together.",
    component: "comparison",
    answer: "What refinancing routes could I explore?",
  },
  {
    reply:
      "These are potential directions to investigate. Requirements still need to be checked.",
    card: "pathways",
    answer: "Show me what a lender option would look like.",
  },
  {
    reply:
      "Here’s an illustrative lender card. These sample terms aren’t an available offer.",
    component: "lender",
    answer: "What documents would I need?",
  },
  {
    reply:
      "Your loan statement is already attached. Here are the remaining documents you may need.",
    card: "documents",
    answer: "What should I do next?",
  },
  {
    reply:
      "Request an up-to-date payoff letter so the final balance can be checked.",
    component: "next",
    answer: "How will I track my application?",
  },
  {
    reply:
      "Here’s a sample of how application progress will appear. Nothing has been submitted.",
    component: "status",
    answer: "I’d like to discuss my options with an advisor.",
  },
  {
    reply:
      "You can ask an advisor to review your refinancing options and next steps. Choose whether to share your conversation summary.",
    component: "handoff",
    answer: "Show me the advisors.",
  },
  {
    reply:
      "Talk to an advisor about refinancing, repayment planning, or questions about funding further study. These profiles and times are samples; selecting one won’t book a real call.",
    component: "advisors",
    answer: "Book Ananya Mehta for 2:30 PM IST.",
  },
  {
    reply: "You’ve booked Ananya Mehta for 2:30 PM IST.",
    answer: "Book Rahul Kapoor for 3:00 PM IST.",
  },
  {
    reply: "You’ve booked Rahul Kapoor for 3:00 PM IST.",
    answer: "Cancel my booking with Rahul Kapoor.",
  },
  {
    reply: "Your booking with Rahul Kapoor for 3:00 PM IST has been cancelled.",
    answer: "Show my booking history.",
  },
  {
    reply:
      "Here is your booking history. Rahul’s cancelled booking is excluded.",
    component: "booking-history",
    bookings: [
      {
        id: "sample-ananya",
        advisor: "Ananya Mehta",
        time: "2:30 PM",
        timezone: "IST",
      },
    ],
  },
];
export default function TestConversation() {
  const [profile, setProfile] = useState(SAMPLE_PROFILE);
  const [correcting, setCorrecting] = useState(false);
  const [messages, setMessages] = useState(() =>
    steps.flatMap((step, index) => [
      ...(index ? [{ role: "user", text: steps[index - 1].answer }] : []),
      { role: "assistant", ...step },
    ]),
  );
  const [stage, setStage] = useState(steps.length - 1);
  const router = useRouter();
  const pathname = usePathname();
  const profileSummaryOpen = pathname === "/chat/test/profile-summary";
  const dashboardOpen = pathname === "/chat/test/dashboard";
  const documentsOpen = pathname === "/chat/test/documents";
  const setView = (path, open) => {
    if (open) router.push(path);
    else if (pathname === path) router.push("/chat/test");
  };
  const setProfileSummaryOpen = open => setView("/chat/test/profile-summary", open);
  const setDashboardOpen = open => setView("/chat/test/dashboard", open);
  const setDocumentsOpen = open => setView("/chat/test/documents", open);
  const [accountView, setAccountView] = useState(null);
  const [contact, setContact] = useState({ name: "", email: "", phone: "" });
  const accountMenu = useRef(null);
  const [voice, setVoice] = useState(false);
  const [query, setQuery] = useState("");
  const search = useRef(null);
  const scroll = useRef(null);
  const shouldScroll = useRef(true);
  const [bookings, setBookings] = useState(() =>
    steps.at(-1).bookings.map((booking) => ({ ...booking })),
  );
  useEffect(() => {
    if (!shouldScroll.current || !scroll.current) return;
    const container = scroll.current;
    const moveToLatest = () =>
      container.scrollTo({ top: container.scrollHeight, behavior: "instant" });
    const frame = requestAnimationFrame(moveToLatest);
    return () => cancelAnimationFrame(frame);
  }, [messages]);
  function rememberBooking(booking) {
    setBookings((current) => {
      const next = [...current, { ...booking, id: crypto.randomUUID() }];
      return next;
    });
  }
  const { documents, removeDocument, replaceDocument, addDocument } =
    useChatDocuments(messages, [
      "loan-statement.pdf",
      "payoff-letter.pdf",
      "salary-slips.pdf",
      "employment-letter.pdf",
      "degree-certificate.pdf",
    ]);
  function send(text, attachments = []) {
    const next = Math.min(stage + 1, steps.length - 1);
    shouldScroll.current = true;
    const value = String(text).toLowerCase();
    if (
      /^(?:please\s+)?(?:(?:show|view|list|see)(?:\s+me)?\s+)?(?:my\s+|the\s+|all\s+|uploaded\s+|attached\s+)*documents[.!?]*$/i.test(
        String(text).trim(),
      )
    ) {
      const files = [
        "loan-statement.pdf",
        ...messages
          .flatMap((message) => message.attachments || [])
          .map((item) => (item.file || item).name),
      ];
      const reply = "Here are your attached documents.";
      setMessages((current) => [
        ...current,
        { role: "user", text },
        {
          role: "assistant",
          reply,
          component: "uploaded-documents",
          documentNames: files,
        },
      ]);
      return { reply };
    }
    if (attachments.length) {
      const reply =
        "Your document is attached and awaiting review. You can add the remaining documents from the checklist.";
      setMessages((current) => [
        ...current,
        { role: "user", text, attachments },
        { role: "assistant", reply },
      ]);
      return { reply };
    }

    if (
      /correct.*(profile|detail)|change.*(profile|detail)|edit.*profile/.test(
        value,
      )
    ) {
      setCorrecting(true);
      const reply =
        "Which detail would you like to change? Tell me the field and its correct value—for example, ‘My interest rate is 10%.’";
      setMessages((current) => [
        ...current,
        { role: "user", text },
        { role: "assistant", reply },
      ]);
      return { reply };
    }
    if (isProfileRequest(String(text))) {
      const reply = "Here’s your current profile.";
      setMessages((current) => [
        ...current,
        { role: "user", text },
        { role: "assistant", reply, card: "summary" },
      ]);
      return { reply };
    }
    if (correcting) {
      const number = value.match(/\d[\d,]*(?:\.\d+)?/);
      const amount = number ? Number(number[0].replaceAll(",", "")) : null;
      let update;
      if (/interest|rate|%/.test(value) && amount > 0 && amount < 100)
        update = { rate: amount };
      else if (
        /month|tenure|remaining/.test(value) &&
        amount > 0 &&
        amount <= 600
      )
        update = { months: amount };
      else if (/balance|owe|outstanding/.test(value) && amount > 0)
        update = { balance: amount };
      else if (/lender (is|to) /i.test(text))
        update = { lender: text.split(/lender (?:is|to) /i)[1].trim() };
      else if (/visa (is|to) /i.test(text))
        update = { visa: text.split(/visa (?:is|to) /i)[1].trim() };
      const reply = update
        ? "Updated your profile."
        : "Please include the detail and its new value, such as ‘My remaining tenure is 60 months’ or ‘My lender is Credila.’";
      if (update) {
        setProfile((current) => ({ ...current, ...update }));
        setCorrecting(false);
      }
      setMessages((current) => [
        ...current,
        { role: "user", text },
        { role: "assistant", reply },
      ]);
      return { reply };
    }
    const reply =
      testActionReply(String(text)) ||
      (/history|\bbookings\b|past.*book|my.*book|scheduled.*(call|appointment)/.test(
        value,
      )
        ? {
            reply: bookings.length
              ? "Here is your booking history."
              : "You haven’t selected an advisor time yet. Choose Book on an advisor card to get started.",
            component: "booking-history",
            bookings: [...bookings],
          }
        : /selected .+ at /.test(value)
          ? {
              reply: `You’ve booked ${
                String(text)
                  .match(/Selected (.+?) at (.+? IST)/)
                  ?.slice(1)
                  .join(" for ") || "your advisor"
              }.`,
            }
          : /book|advisor|call/.test(value)
            ? {
                reply: "Choose an advisor and select a time below.",
                component: "advisors",
              }
            : stage < steps.length - 1
              ? steps[next]
              : {
                  reply:
                    "What would you like to review—your profile, documents, repayment scenarios, or advisor bookings?",
                });
    setMessages((current) => [
      ...current,
      {
        role: "user",
        text: /selected .+ at /i.test(text)
          ? `Book ${
              String(text)
                .match(/Selected (.+?) at (.+? IST)/)
                ?.slice(1)
                .join(" for ") || "an advisor"
            }.`
          : text,
        attachments,
      },
      { role: "assistant", ...reply },
    ]);
    setStage(next);
    return { reply: reply.reply };
  }
  function renderComponent(message) {
    const props = { onAction: send, onBooking: rememberBooking };
    if (message.storyCard)
      return <ConversationCard card={message.storyCard} onSend={send} />;
    if (message.component === "uploaded-documents")
      return (
        <div className="test-history-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Document</th>
              </tr>
            </thead>
            <tbody>
              {message.documentNames.map((name, index) => (
                <tr key={`${name}-${index}`}>
                  <td>{name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    if (message.component === "booking-history")
      return (
        <div className="test-history-table">
          {message.bookings?.length ? (
            <table>
              <thead>
                <tr>
                  <th scope="col">Advisor</th>
                  <th scope="col">Time</th>
                </tr>
              </thead>
              <tbody>
                {message.bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.advisor}</td>
                    <td>
                      {booking.time} {booking.timezone}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
      );
    const components = {
      choices: QuickAnswerChoices,
      review: DocumentReview,
      comparison: LoanComparison,
      lender: LenderOptionCard,
      next: NextStepCard,
      status: ApplicationStatus,
      handoff: AdvisorHandoff,
      advisors: AdvisorCards,
    };
    const Component = components[message.component];
    if (message.component === "choices") return null;
    if (Component) return <Component {...props} />;
    if (!message.card) return null;
    const card =
      message.card === "savings"
        ? buildCard(
            "savings",
            profile,
            message.scenario || { rate: 8, months: 84, fee: 300 },
          )
        : {
            type: message.card,
            profile,
            documentType: message.documentType || "loan_statement",
            attachedDocuments:
              message.card === "documents" ? ["statement"] : undefined,
            completedFiles:
              message.card === "upload" && !message.documentType
                ? ["loan-statement.pdf"]
                : undefined,
          };
    return <ConversationCard card={card} onSend={send} />;
  }
  return (
    <main className="test-shell chat-main chat-workspace">
      <ChatNavigation
        accountControl={
          <details className="chat-profile" ref={accountMenu}>
            <summary aria-label="Your account">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
              </svg>
              <span>Profile</span>
            </summary>
            <div className="chat-profile-menu">
              <button
                onClick={() => {
                  accountMenu.current.open = false;
                  setAccountView("profile");
                }}
              >
                Profile
              </button>
              <button
                onClick={() => {
                  accountMenu.current.open = false;
                  setDocumentsOpen(false);
                  setProfileSummaryOpen(false);
                  setDashboardOpen(true);
                }}
              >
                Dashboard
              </button>
              <button
                onClick={() => {
                  sessionStorage.removeItem("gradright.contact");
                  window.location.assign("/auth");
                }}
              >
                Log out
              </button>
            </div>
          </details>
        }
        profileSummaryOpen={profileSummaryOpen}
        onProfileSummary={() => {
          setDashboardOpen(false);
          setDocumentsOpen(false);
          setProfileSummaryOpen(true);
        }}
        documentsOpen={documentsOpen}
        dashboardOpen={dashboardOpen}
        onDocuments={() => {
          setDashboardOpen(false);
          setProfileSummaryOpen(false);
          setDocumentsOpen(true);
        }}
        onNewChat={() => window.location.assign("/chat")}
        onDashboard={() => {
          setDocumentsOpen(false);
          setProfileSummaryOpen(false);
          setDashboardOpen(true);
        }}
        onProfile={() => setAccountView("profile")}
        onSend={(text) => {
          setDocumentsOpen(false);
          setDashboardOpen(false);
          send(text);
        }}
        recentTitle="Refinancing walkthrough"
        onConversation={() => {
          setProfileSummaryOpen(false);
          setDocumentsOpen(false);
          setDashboardOpen(false);
          scroll.current?.scrollTo({ top: scroll.current.scrollHeight });
        }}
      />
      {profileSummaryOpen && (
        <ChatProfileSummary
          onUpdate={(field, value) =>
            setProfile((current) => ({ ...current, [field]: value }))
          }
          profile={profile}
          onConversation={() => setProfileSummaryOpen(false)}
          onSend={(text) => {
            setProfileSummaryOpen(false);
            send(text);
          }}
        />
      )}
      {dashboardOpen && (
        <ChatDashboard
          documents={documents}
          onUpload={addDocument}
          onReplace={replaceDocument}
          onDelete={removeDocument}
          profile={profile}
          messages={messages.map((message) => ({
            ...message,
            attachments: [],
          }))}
          onConversation={() => setDashboardOpen(false)}
          onDocuments={() => {
            setDashboardOpen(false);
            setProfileSummaryOpen(false);
            setDocumentsOpen(true);
          }}
          onSend={(text) => {
            setDashboardOpen(false);
            setDocumentsOpen(false);
            send(text);
          }}
          bookings={bookings}
          sampleDocuments={documents.map((document) => document.name)}
        />
      )}
      {documentsOpen && (
        <ChatDocuments
          profile={profile}
          onUpload={addDocument}
          documents={documents}
          onDelete={removeDocument}
          onReplace={replaceDocument}
        />
      )}
      <header className="chat-topbar">
        <a href="/chat" className="chat-brand">
          <img
            src="/assets/gradright.svg"
            width="150"
            height="34"
            alt="GradRight"
          />
        </a>
      </header>
      <div className="chat-scroll" ref={scroll}>
        <div className="chat-intro">
          <h1>
            Let’s find your
            <br />
            <span>way forward.</span>
          </h1>
          <p>Start a conversation about refinancing your education loan.</p>
        </div>
        <div className="test-thread">
          {messages.map((message, index) => (
            <article key={index} className={`test-turn ${message.role}`}>
              <div className={`chat-message ${message.role}`}>
                <p>{message.text || message.reply}</p>
                {message.attachments?.length > 0 &&
                  message.attachments.map((file, fileIndex) => (
                    <AttachmentPreview
                      key={fileIndex}
                      file={file.file || file}
                    />
                  ))}
              </div>
              {message.role === "assistant" && renderComponent(message)}
            </article>
          ))}
        </div>
        {stage < steps.length - 1 && (
          <div className="chat-suggestions">
            <button onClick={() => send(steps[stage].answer)}>
              {steps[stage].answer} ↗
            </button>
          </div>
        )}
      </div>
      <div className="test-composer">
        <ChatComposer onSend={send} onOpenVoice={() => setVoice(true)} />
      </div>
      {accountView && (
        <AccountPanel
          view={accountView}
          contact={contact}
          bookings={bookings}
          documentNames={["loan-statement.pdf"]}
          documentCount={
            1 +
            messages.reduce(
              (total, message) => total + (message.attachments?.length || 0),
              0,
            )
          }
          profile={profile}
          messages={messages.map((message) =>
            message.card === "savings"
              ? {
                  ...message,
                  card: buildCard("savings", profile, {
                    rate: 8,
                    months: 84,
                    fee: 300,
                  }),
                }
              : message,
          )}
          onClose={() => setAccountView(null)}
          onChat={send}
          onSave={(details) => {
            setContact(details);
            setAccountView(null);
          }}
        />
      )}
      {voice && (
        <VoiceConversation
          onClose={() => setVoice(false)}
          onSend={async (text) => send(text)}
        />
      )}
      <dialog
        ref={search}
        className={`chat-search-dialog${query.trim() ? " has-results" : ""}`}
        aria-label="Search this conversation"
        onClose={() => setQuery("")}
        onClick={(event) => {
          if (event.target === search.current) search.current.close();
        }}
      >
        <div className="chat-search-panel">
          <div className="chat-search-field">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 5 5" />
            </svg>
            <input
              autoFocus
              type="search"
              aria-label="Search this conversation"
              placeholder="Search this conversation…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button
                className="chat-search-icon-button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  search.current.querySelector("input").focus();
                }}
              >
                ×
              </button>
            )}
          </div>
          {query.trim() && (
            <div className="chat-search-results">
              {messages
                .filter((message) =>
                  (message.text || message.reply)
                    .toLowerCase()
                    .includes(query.toLowerCase()),
                )
                .map((message, index) => (
                  <p key={index}>{message.text || message.reply}</p>
                ))}
            </div>
          )}
        </div>
      </dialog>
    </main>
  );
}
