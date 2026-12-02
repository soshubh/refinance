"use client";
import ProfileSummaryCard from "./refinance/profile-summary-card";
export default function ChatProfileSummary({
  profile,
  contact,
  isExample = false,
  onUpdate,
  onConversation,
  onSend,
}) {
  const hasDetails = [
    ...Object.values(profile),
    contact?.phone,
    contact?.name,
    contact?.email,
  ].some((value) => value !== null && value !== "" && value !== undefined);
  return (
    <section
      className="workspace-profile-summary"
      aria-labelledby="profile-summary-heading"
    >
      <header>
        <h1 id="profile-summary-heading">Profile summary</h1>
      </header>
      <div className="workspace-profile-body">
        {isExample && (
          <p className="profile-example-notice" role="note">
            Example profile · Fictional details for preview. Your captured
            details take priority when available.
          </p>
        )}
        {hasDetails ? (
          <ProfileSummaryCard
            profile={profile}
            contact={contact}
            isExample={isExample}
            onSend={onSend}
            onUpdate={onUpdate}
          />
        ) : (
          <div className="workspace-profile-empty">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 22v-2a8 8 0 0 1 16 0v2" />
            </svg>
            <h2>Let’s get to know your loan first.</h2>
            <p>
              Tell Graddi about your current loan and refinancing goals. Your
              details will appear here as you share them.
            </p>
            <button className="button primary" onClick={onConversation}>
              Start conversation
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
