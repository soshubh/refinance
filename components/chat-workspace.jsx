"use client";
import { usePathname, useRouter } from "next/navigation";
import { calculateRefinanceSavings } from "../lib/refinance-savings.mjs";
import { validateJourneyForm } from "../lib/journey-form.mjs";
import { STARTER_OPTIONS } from "../lib/predefined-chat.mjs";
import ChatMessageText from "./chat-message-text";
import { useEffect, useRef, useState } from "react";
import { predefinedReply } from "../lib/predefined-chat.mjs";
import { normaliseBookingPhone } from "../lib/call-booking.mjs";
import useCallBooking from "./use-call-booking";
import ConversationCard from "./refinance/conversation-card";
import { EMPTY_PROFILE, isProfileRequest } from "../lib/chat-assistant.mjs";
import ChatProfileSummary from "./chat-profile-summary";
import ChatDashboard from "./chat-dashboard";
import useChatDocuments from "./use-chat-documents";
import ChatDocuments from "./chat-documents";
import ChatNavigation from "./chat-navigation";
import AccountPanel from "./account-panel";
import VoiceConversation from "./voice-conversation";
import ChatComposer from "./chat-composer";
import AttachmentPreview from "./attachment-preview";
import { SESSION_KEY } from "./phone-form";
import { prototypeLoginStep } from "../lib/prototype-login.mjs";
import {
  needsSignupForResult,
  nextIntakeQuestion,
} from "../lib/refinance-intake.mjs";
import { publishedStoriesReply } from "../lib/published-stories.mjs";
const welcome = {
  role: "assistant",
  text: "Hi, welcome to your fresh start.\nI can help you organise your refinancing journey. What would you like to work on first?",
};
const suggestions = STARTER_OPTIONS;
export default function Chat({
  basePath = "/chat",
  exampleProfile = null,
  exampleContact = null,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const profileSummaryOpen = pathname === `${basePath}/profile-summary`;
  const dashboardOpen = pathname === `${basePath}/dashboard`;
  const documentsOpen = pathname === `${basePath}/documents`;
  const setView = (path, open) => {
    if (open) router.push(path);
    else if (pathname === path) router.push(basePath);
  };
  const setProfileSummaryOpen = (open) =>
    setView(`${basePath}/profile-summary`, open);
  const setDashboardOpen = (open) => setView(`${basePath}/dashboard`, open);
  const setDocumentsOpen = (open) => setView(`${basePath}/documents`, open);
  const [accountView, setAccountView] = useState(null);
  const accountMenu = useRef(null);
  const [contact, setContact] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [exampleDetails, setExampleDetails] = useState(exampleProfile);
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const exampleMode =
    !!exampleDetails &&
    profileSummaryOpen &&
    !Object.values(profile).some((value) => value != null && value !== "");
  const guardedRoute = useRef(null);
  useEffect(() => {
    if (
      !sessionReady ||
      contact ||
      exampleMode ||
      [basePath, `${basePath}/documents`].includes(pathname)
    )
      return;
    if (guardedRoute.current === pathname) return;
    guardedRoute.current = pathname;
    const destination = pathname;
    router.replace(basePath);
    startLogin(() => router.push(destination));
  }, [sessionReady, contact, pathname, router, basePath, exampleMode]);
  const [demoBookings, setDemoBookings] = useState([]);
  const predefinedState = useRef({});
  const activeForm = useRef(null);
  const loginState = useRef({ phase: null });
  const deferredAction = useRef(null);
  const guestStorageReady = useRef(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const pending = false;
  const [followups, setFollowups] = useState([]);
  const activeRequest = useRef(null);
  useEffect(() => () => activeRequest.current?.abort(), []);
  const [messages, setMessages] = useState([welcome]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const end = useRef(null);
  const searchDialog = useRef(null);
  const messageElements = useRef([]);
  const searchResults = query.trim()
    ? messages
        .map((message, index) => ({ ...message, index }))
        .filter((message) =>
          (
            message.text +
            " " +
            (message.attachments || []).map((item) => item.file.name).join(" ")
          )
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
        )
    : [];
  function closeSearch() {
    searchDialog.current.close();
  }
  function jumpToMessage(index) {
    closeSearch();
    const element = messageElements.current[index];
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "center",
    });
  }
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY));
      if (saved?.prototypeLogin === true && /^\+\d{8,15}$/.test(saved.phone))
        setContact(saved);
    } catch {
      /* Browsing and intake remain available without session storage. */
    } finally {
      setSessionReady(true);
    }
  }, []);
  useEffect(() => {
    // Guest drafts are local to this page visit and deliberately reset on reload.
    try {
      localStorage.removeItem("gradright.guest-chat");
    } catch {}
    guestStorageReady.current = true;
  }, []);
  useEffect(() => {
    if (!guestStorageReady.current) return;
    try {
      if (contact) localStorage.removeItem("gradright.guest-chat");
      else
        localStorage.setItem(
          "gradright.guest-chat",
          JSON.stringify({ messages, answers: profile }),
        );
    } catch {
      /* Chat remains usable if browser storage is unavailable. */
    }
  }, [messages, profile, contact]);
  function loggedIn(details) {
    setContact(details);
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(details));
    } catch {}
  }
  function startLogin(
    action,
    optional = false,
    purpose = "view your comparison",
    signup = false,
  ) {
    deferredAction.current = action;
    loginState.current = { phase: "phone", optional };
    setFollowups(optional ? ["Skip for now"] : []);
    setMessages((current) => [
      ...current,
      {
        role: "assistant",
        card: { type: "contact-login", phase: "phone" },
        text: optional
          ? "You can log in now or skip for now. Enter your contact number below."
          : `${signup ? "Sign up or log in" : "Log in"} to ${purpose}. Enter your contact number below.`,
      },
    ]);
  }
  function showResult(result) {
    const card = ["journey-form", "calculator"].includes(result.card?.type)
      ? { ...result.card, id: crypto.randomUUID() }
      : result.card;
    activeForm.current = ["journey-form", "calculator"].includes(card?.type)
      ? card.id
      : null;
    setMessages((current) => [
      ...current,
      { role: "assistant", text: result.reply, card },
    ]);
    setFollowups(result.suggestions);
  }
  function continueSavings(card, loan, scenario) {
    if (
      activeForm.current !== card.id ||
      !calculateRefinanceSavings(loan, scenario)
    )
      return false;
    activeForm.current = null;
    setMessages((current) => [
      ...current,
      { role: "user", text: "Continue with this savings scenario" },
    ]);
    applyPredefined("Continue to eligibility", {
      ...profile,
      ...loan,
      refinanceScenario: scenario,
    });
    return true;
  }
  function submitGroup(card, values) {
    if (activeForm.current !== card.id) return false;
    const result = validateJourneyForm(card.section, values, profile);
    if (!result.valid) return false;
    activeForm.current = null;
    setMessages((current) => [
      ...current,
      {
        role: "user",
        text: `${card.section === "A" ? "Eligibility" : card.section === "B" ? "Current loan" : "Profile"} details submitted`,
      },
    ]);
    applyPredefined("Continue", result.profile);
    return true;
  }
  function applyPredefined(
    value,
    activeProfile = profile,
    signedIn = !!contact,
  ) {
    const wasIntake = predefinedState.current.intake;
    const result = predefinedReply(
      value,
      activeProfile,
      predefinedState.current,
      { loggedIn: signedIn, grouped: true },
    );
    predefinedState.current = result.state;
    setProfile(result.profile);
    if (result.requiresLogin) {
      activeForm.current = null;
      startLogin(
        () => applyPredefined("Continue", result.profile, true),
        false,
        "continue your refinance journey",
        true,
      );
      return result;
    }
    if (!signedIn && needsSignupForResult(result.card)) {
      startLogin(() => showResult(result));
      return result;
    }
    showResult(result);
    if (
      !contact &&
      wasIntake &&
      !result.state.scenario &&
      !result.state.intake &&
      !nextIntakeQuestion(result.profile)
    ) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: "You can log in now to access your profile, or skip for now and continue exploring.",
        },
      ]);
      setFollowups(["Log in", "Skip for now"]);
    }
    return result;
  }
  useEffect(() => {
    if (messages.length > 1)
      end.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "end",
      });
  }, [messages]);
  const { documents, removeDocument, replaceDocument, addDocument } =
    useChatDocuments(messages, []);
  function withDocumentLogin(upload) {
    if (contact) {
      return upload();
    }
    router.push(basePath);
    startLogin(
      () => {
        upload();
        router.push(`${basePath}/documents`);
      },
      false,
      "upload your document",
    );
  }
  const handleBooking = useCallBooking({
    setMessages,
    setFollowups,
    prototype: true,
    contact,
    onDemoContact: (details) => {
      loggedIn({ ...details, prototypeLogin: true });
    },
    onBooking: (booking) => setDemoBookings((current) => [...current, booking]),
  });
  async function send(text, attachments = []) {
    const value = text.trim();
    if (activeRequest.current || (!value && !attachments.length)) return;
    if (loginState.current.phase) {
      const phase = loginState.current.phase;
      const result = prototypeLoginStep(loginState.current, value);
      loginState.current = result.state;
      setMessages((current) => [
        ...current,
        {
          role: "user",
          text:
            phase === "otp"
              ? "••••••"
              : /^\+/.test(value)
                ? `Phone ending ${value.replace(/\D/g, "").slice(-4)}`
                : value,
        },
        {
          role: "assistant",
          text: result.reply,
          card: result.state.phase
            ? {
                type: "contact-login",
                phase: result.state.phase,
                phone: result.state.phone,
              }
            : null,
        },
      ]);
      setFollowups(result.suggestions || []);
      if (result.cancelled) {
        deferredAction.current = null;
        setFollowups(["Compare scenarios", "Book a call"]);
      }
      if (result.contact) {
        loggedIn(result.contact);
        const action = deferredAction.current;
        deferredAction.current = null;
        if (action) action();
      }
      return;
    }
    if (!contact && /^(log in|login)$/i.test(value)) {
      setMessages((current) => [...current, { role: "user", text: value }]);
      startLogin(
        () => setFollowups(["Compare scenarios", "Book a call"]),
        true,
      );
      return;
    }
    if (!contact && /^skip(?: for now)?$/i.test(value)) {
      setMessages((current) => [
        ...current,
        { role: "user", text: value },
        {
          role: "assistant",
          text: "You can continue without logging in. Would you like to compare a scenario or book a call?",
        },
      ]);
      setFollowups(["Compare scenarios", "Book a call"]);
      return;
    }
    if (await handleBooking(value)) return;
    const suppliedPhone = /^\s*\+/.test(value)
      ? normaliseBookingPhone(value)
      : null;
    if (suppliedPhone) {
      setMessages((current) => [
        ...current,
        { role: "user", text: `Phone ending ${suppliedPhone.slice(-4)}` },
      ]);
      if (contact) {
        setMessages((current) => [
          ...current,
          {
            role: "assistant",
            text: "You’re already logged in. Your phone number hasn’t changed.",
          },
        ]);
        return;
      }
      const resume = messages
        .filter((message) => message.role === "assistant")
        .at(-1)?.text;
      const question =
        predefinedState.current.scenario?.field === "months"
          ? "What repayment term would you like to compare? For example, 12 months or 2 years."
          : resume;
      deferredAction.current = () => {
        if (question)
          setMessages((current) => [
            ...current,
            { role: "assistant", text: question },
          ]);
      };
      const result = prototypeLoginStep({ phase: "phone" }, suppliedPhone);
      loginState.current = result.state;
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: result.reply,
          card: result.state.phase
            ? {
                type: "contact-login",
                phase: result.state.phase,
                phone: result.state.phone,
              }
            : null,
        },
      ]);
      setFollowups([]);
      return;
    }

    const history = [...messages, { role: "user", text: value, attachments }];
    setMessages(history);
    setQuery("");
    if (/^open documents$/i.test(value)) {
      setDocumentsOpen(true);
      return;
    }
    const published = publishedStoriesReply(value);
    if (published) {
      setMessages([
        ...history,
        { role: "assistant", text: published.reply, card: published.card },
      ]);
      setFollowups([]);
      return published;
    }
    if (attachments.length) {
      setMessages([
        ...history,
        {
          role: "assistant",
          text: "Your documents are attached. You can manage them in Documents.",
        },
      ]);
      setFollowups([]);
      return;
    }
    if (!contact && isProfileRequest(value)) {
      startLogin(() => setProfileSummaryOpen(true));
      return;
    }
    return applyPredefined(value);
  }
  return (
    <div className="chat-shell">
      <main className="chat-main chat-workspace">
        <ChatNavigation
          loggedIn={!!contact || exampleMode}
          accountControl={
            contact ? (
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
                  <span className="workspace-account-label">
                    Account<small>{contact.phone}</small>
                  </span>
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
                      activeRequest.current?.abort();
                      setVoiceOpen(false);
                      sessionStorage.removeItem(SESSION_KEY);
                      setMessages([welcome]);
                      setProfile(EMPTY_PROFILE);
                      setContact(null);
                      setDemoBookings([]);
                      setDashboardOpen(false);
                      setDocumentsOpen(false);
                      setProfileSummaryOpen(false);
                      predefinedState.current = {};
                    }}
                  >
                    Log out
                  </button>
                </div>
              </details>
            ) : (
              <button
                className="workspace-login-button"
                onClick={() => {
                  setDashboardOpen(false);
                  setDocumentsOpen(false);
                  startLogin(null);
                }}
              >
                Log in
              </button>
            )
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
          onNewChat={() => {
            activeRequest.current?.abort();
            setMessages([welcome]);
            setProfile(EMPTY_PROFILE);
            setFollowups([]);
          }}
          onDashboard={() => {
            if (!contact) {
              startLogin(() => setDashboardOpen(true));
              return;
            }
            setDocumentsOpen(false);
            setProfileSummaryOpen(false);
            setDashboardOpen(true);
          }}
          onProfile={() => setAccountView("profile")}
          onSend={(text) => {
            setDocumentsOpen(false);
            send(text);
          }}
          recentTitle={
            messages.find((message) => message.role === "user")?.text ||
            "New refinancing conversation"
          }
          onConversation={() => {
            setProfileSummaryOpen(false);
            setDocumentsOpen(false);
            setDashboardOpen(false);
            end.current?.scrollIntoView({ block: "end" });
          }}
        />
        {(contact || exampleMode) && profileSummaryOpen && (
          <ChatProfileSummary
            isExample={exampleMode}
            contact={exampleMode ? exampleContact : contact}
            onUpdate={(field, value) =>
              (exampleMode ? setExampleDetails : setProfile)((current) => ({
                ...current,
                [field]: value,
              }))
            }
            profile={exampleMode ? exampleDetails : profile}
            onConversation={() => setProfileSummaryOpen(false)}
            onSend={(text) => {
              setProfileSummaryOpen(false);
              send(text);
            }}
          />
        )}
        {contact && dashboardOpen && (
          <ChatDashboard
            bookings={demoBookings}
            documents={documents}
            onUpload={(type, file) =>
              withDocumentLogin(() => addDocument(type, file))
            }
            onReplace={(id, file) =>
              withDocumentLogin(() => replaceDocument(id, file))
            }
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
            sampleDocuments={documents.map((document) => document.name)}
          />
        )}
        {documentsOpen && (
          <ChatDocuments
            profile={profile}
            onUpload={(type, file) =>
              withDocumentLogin(() => addDocument(type, file))
            }
            documents={documents}
            onDelete={removeDocument}
            onReplace={(id, file) =>
              withDocumentLogin(() => replaceDocument(id, file))
            }
          />
        )}
        <header className="chat-topbar">
          <a href="/" aria-label="GradRight home" className="chat-brand">
            <img
              src="/assets/gradright.svg"
              alt="GradRight"
              width="150"
              height="34"
            />
          </a>
        </header>
        <dialog
          ref={searchDialog}
          className={`chat-search-dialog${query.trim() ? " has-results" : ""}`}
          id="conversation-search"
          aria-label="Search this conversation"
          onClose={() => {
            setSearchOpen(false);
            setQuery("");
          }}
          onClick={(event) => {
            if (event.target === searchDialog.current) closeSearch();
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
              <label htmlFor="search-messages" className="visually-hidden">
                Search this conversation
              </label>
              <input
                autoFocus
                id="search-messages"
                type="search"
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
                    searchDialog.current.querySelector("input").focus();
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="m6 6 12 12M6 18 18 6" />
                  </svg>
                </button>
              )}
            </div>
            {query.trim() && (
              <div className="chat-search-results">
                <p className="chat-search-status" role="status">
                  {searchResults.length
                    ? `${searchResults.length} matching ${searchResults.length === 1 ? "message" : "messages"}`
                    : "No messages found. Try another search."}
                </p>
                {searchResults.length > 0 && (
                  <ul>
                    {searchResults.map((result) => (
                      <li key={result.index}>
                        <button onClick={() => jumpToMessage(result.index)}>
                          <span>
                            {result.role === "user" ? "You" : "Reply"}
                          </span>
                          <p>{result.text}</p>
                          <span
                            className="chat-search-result-arrow"
                            aria-hidden="true"
                          >
                            ↗
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </dialog>
        <div className="chat-scroll">
          {messages.length === 1 && (
            <div className="chat-intro">
              <h1>
                Let’s find your
                <br />
                <span>way forward.</span>
              </h1>
              <p>Start a conversation about refinancing your education loan.</p>
            </div>
          )}
          <div
            className="chat-messages"
            role="log"
            aria-label="Conversation"
            aria-live="polite"
          >
            {messages.map((message, index) => (
              <article
                key={index}
                ref={(element) => {
                  messageElements.current[index] = element;
                }}
                tabIndex={-1}
                className={
                  [
                    "published-stories",
                    "similar-profiles",
                    "journey-form",
                    "calculator",
                    "contact-login",
                  ].includes(message.card?.type)
                    ? "published-stories-turn"
                    : `chat-message ${message.role}`
                }
              >
                <span className="visually-hidden">
                  {message.role === "assistant" ? "Assistant" : "You"}
                </span>
                <>
                  {message.text && (
                    <p
                      className={
                        [
                          "published-stories",
                          "similar-profiles",
                          "journey-form",
                          "calculator",
                          "contact-login",
                        ].includes(message.card?.type)
                          ? "chat-message assistant"
                          : undefined
                      }
                    >
                      <ChatMessageText
                        text={message.text}
                        emphasis={message.emphasis}
                      />
                    </p>
                  )}
                  {message.card && (
                    <ConversationCard
                      card={message.card}
                      active={
                        message.card.type === "contact-login"
                          ? index === messages.length - 1
                          : message.card.id === activeForm.current
                      }
                      onContinueSavings={(loan, scenario) =>
                        continueSavings(message.card, loan, scenario)
                      }
                      onSubmitGroup={(values) =>
                        submitGroup(message.card, values)
                      }
                      onSend={send}
                      disabled={pending}
                    />
                  )}
                  {message.attachments?.map((item) => (
                    <AttachmentPreview key={item.id} file={item.file} />
                  ))}
                </>
              </article>
            ))}
          </div>
          {messages.length === 1 && (
            <div className="chat-suggestions">
              {suggestions.map((text) => (
                <button key={text} onClick={() => send(text)}>
                  {text}
                </button>
              ))}
            </div>
          )}
          {pending && (
            <p className="assistant-status" role="status">
              Thinking…
            </p>
          )}
          {!pending && followups.length > 0 && (
            <div className="chat-suggestions">
              {followups.map((text) => (
                <button key={text} onClick={() => send(text)}>
                  {text}
                </button>
              ))}
            </div>
          )}
          <div ref={end} />
        </div>
        <ChatComposer
          onSend={send}
          onOpenVoice={() => setVoiceOpen(true)}
          disabled={pending || voiceOpen}
        />
        {accountView && (
          <AccountPanel
            view={accountView}
            contact={contact || {}}
            profile={profile}
            messages={messages}
            onClose={() => setAccountView(null)}
            onChat={send}
            onSave={(details) => {
              sessionStorage.setItem(SESSION_KEY, JSON.stringify(details));
              setContact(details);
              setAccountView(null);
            }}
          />
        )}
        {voiceOpen && (
          <VoiceConversation
            onSend={send}
            onClose={() => setVoiceOpen(false)}
          />
        )}
      </main>
    </div>
  );
}
