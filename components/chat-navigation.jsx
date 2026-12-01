"use client";
import { useEffect, useRef, useState } from "react";
import "./chat-navigation.css";
function NavIcon({ name }) {
  const paths = {
    graddie: (
      <>
        <ellipse cx="12" cy="12" rx="10" ry="5" />
        <ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(120 12 12)" />
      </>
    ),
    community: (
      <>
        <circle cx="9" cy="7" r="3" />
        <path d="M3 20v-2a6 6 0 0 1 12 0v2ZM16 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 5" />
      </>
    ),
    services: (
      <>
        <circle cx="12" cy="7" r="5" />
        <path d="M7 8a6 6 0 1 0 5 10 6 6 0 1 0 5-10" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
      </>
    ),
    document: (
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5" />
    ),
    advisor: (
      <>
        <path d="M4 13v-1a8 8 0 0 1 16 0v1M4 12H3v6h4v-6H4m16 0h1v6h-4v-6h3M17 18c0 3-2 3-5 3" />
      </>
    ),
    chat: (
      <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2v-10A8.5 8.5 0 0 1 10.5 3h2a8.5 8.5 0 0 1 8.5 8.5Z" />
    ),
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
export default function ChatNavigation({
  accountControl,
  loggedIn = true,
  onProfileSummary,
  profileSummaryOpen = false,
  onDocuments,
  documentsOpen = false,
  dashboardOpen = false,
  onNewChat,
  onDashboard,
  onProfile,
  onSend,
  recentTitle = "Refinancing conversation",
  onConversation,
}) {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(false);
  const toastTimer = useRef(null);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  function showExistingToast() {
    setToast(true);
    setOpen(false);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(false), 3000);
  }
  const act = (callback) => {
    callback();
    setOpen(false);
  };
  return (
    <>
      {toast && (
        <div className="workspace-toast" role="status">
          Already exists
        </div>
      )}
      <button
        className="workspace-menu-toggle"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      {open && (
        <button
          className="workspace-sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`workspace-sidebar${open ? " is-open" : ""}`}
        aria-label="Main navigation"
      >
        <div className="workspace-sidebar-brand">
          <a href="/">
            <img
              src="/assets/gradright.svg"
              alt="GradRight"
              width="150"
              height="34"
            />
          </a>
        </div>
        <nav className="workspace-links">
          <button
            aria-current={
              !dashboardOpen && !documentsOpen && !profileSummaryOpen
                ? "page"
                : undefined
            }
            onClick={() => act(onConversation)}
          >
            <NavIcon name="graddie" />
            My chats
          </button>
          <button
            aria-current={dashboardOpen ? "page" : undefined}
            onClick={() => act(onDashboard)}
          >
            <NavIcon name="dashboard" />
            Dashboard
          </button>
          {loggedIn && (
            <button
              aria-current={profileSummaryOpen ? "page" : undefined}
              onClick={() => act(onProfileSummary)}
            >
              <NavIcon name="document" />
              Profile summary
            </button>
          )}
          <button
            aria-current={documentsOpen ? "page" : undefined}
            onClick={() => act(onDocuments)}
          >
            <NavIcon name="document" />
            Documents
          </button>
          <button
            onClick={() =>
              act(() => onSend("I would like to talk to an advisor."))
            }
          >
            <NavIcon name="advisor" />
            Talk to an advisor
          </button>
          <details className="workspace-services" open>
            <summary>
              <NavIcon name="services" />
              <span>Other services</span>
              <svg
                className="workspace-chevron"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="m7 10 5 5 5-5" />
              </svg>
            </summary>
            <div>
              <button onClick={showExistingToast}>Home</button>
              {[
                "Undergraduate",
                "Education loans",
                "Online Certifications",
                "Insurance",
              ].map((service) => (
                <button key={service} onClick={showExistingToast}>
                  {service}
                </button>
              ))}
            </div>
          </details>
        </nav>
        <div className="workspace-account">{accountControl}</div>
      </aside>
      {!dashboardOpen && !profileSummaryOpen && (
        <nav className="workspace-switcher" aria-label="Workspace views">
          <button
            className={!documentsOpen && !dashboardOpen ? "is-active" : ""}
            aria-current={!documentsOpen && !dashboardOpen ? "page" : undefined}
            onClick={onConversation}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              aria-hidden="true"
            >
              <ellipse cx="12" cy="12" rx="10" ry="5" />
              <ellipse
                cx="12"
                cy="12"
                rx="10"
                ry="5"
                transform="rotate(60 12 12)"
              />
              <ellipse
                cx="12"
                cy="12"
                rx="10"
                ry="5"
                transform="rotate(120 12 12)"
              />
            </svg>
            Graddie
          </button>
          <button
            className={documentsOpen ? "is-active" : ""}
            aria-current={documentsOpen ? "page" : undefined}
            onClick={onDocuments}
          >
            Documents
          </button>
        </nav>
      )}
    </>
  );
}
