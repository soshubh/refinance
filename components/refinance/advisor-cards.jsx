"use client";
import { useRef, useState } from "react";
const ADVISORS = [
  {
    id: "international",
    initials: "AM",
    name: "Ananya Mehta",
    role: "International refinancing advisor",
    tags: ["INR → USD", "OPT & H-1B"],
    languages: "English · Hindi",
    slots: ["10:00 AM", "2:30 PM", "5:00 PM"],
  },
  {
    id: "repayment",
    initials: "RK",
    name: "Rahul Kapoor",
    role: "Education loan advisor",
    tags: ["Repayment planning", "Balance transfers"],
    languages: "English · Hindi",
    slots: ["11:30 AM", "3:00 PM", "6:00 PM"],
  },
];
export default function AdvisorCards({ onAction, onBooking }) {
  const dialog = useRef(null);
  const [advisor, setAdvisor] = useState(null);
  const [slot, setSlot] = useState("");
  const [selected, setSelected] = useState({});
  function open(person) {
    setAdvisor(person);
    setSlot("");
    dialog.current.showModal();
  }
  return (
    <section
      className="conversation-card advisor-cards"
      aria-label="Advisor cards"
    >
      <header className="response-card-header">
        <div>
          <h2>Talk to an advisor</h2>
          <p className="conversation-card-note">
            Find the right next step for your loan.
          </p>
        </div>
      </header>
      <div className="advisor-card-list">
        {ADVISORS.map((person) => (
          <article
            className="advisor-person-card advisor-person-compact"
            key={person.id}
          >
            <div className="advisor-person-header">
              <span className="advisor-avatar" aria-hidden="true">
                {person.initials}
              </span>
              <div>
                <h3>{person.name}</h3>
                <p>{person.role}</p>
              </div>
              <button
                className="extra-action"
                onClick={() => open(person)}
                aria-haspopup="dialog"
              >
                {selected[person.id] ? "Change time" : "Book"}
              </button>
            </div>
            <div className="advisor-person-meta">
              <span>{person.languages}</span>
              <span>
                {selected[person.id]
                  ? `${selected[person.id]} IST · selected`
                  : "20-minute call"}
              </span>
            </div>
          </article>
        ))}
      </div>
      <p className="conversation-card-note">
        Sample availability · no appointment will be created.
      </p>
      <dialog
        ref={dialog}
        className="advisor-booking-dialog"
        aria-labelledby="advisor-booking-title"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        {advisor && (
          <>
            <header className="advisor-dialog-header">
              <div>
                <h2 id="advisor-booking-title">Book a conversation</h2>
                <p>{advisor.name} · 20-minute call</p>
              </div>
              <button
                className="advisor-dialog-close"
                aria-label="Close booking"
                onClick={() => dialog.current.close()}
              >
                ×
              </button>
            </header>
            <p className="advisor-time-label">Sample availability · IST</p>
            <div className="advisor-slots">
              {advisor.slots.map((time) => (
                <button
                  key={time}
                  aria-pressed={slot === time}
                  onClick={() => setSlot(time)}
                >
                  {time}
                </button>
              ))}
            </div>
            <p className="conversation-card-note">
              Scheduling isn’t connected. This selection won’t create an
              appointment.
            </p>
            <button
              className="button primary"
              disabled={!slot}
              onClick={() => {
                setSelected((current) => ({ ...current, [advisor.id]: slot }));
                dialog.current.close();
                onBooking?.({
                  advisor: advisor.name,
                  time: slot,
                  timezone: "IST",
                  status: "Selected · not booked",
                });
                onAction?.(
                  `Selected ${advisor.name} at ${slot} IST. No appointment has been created.`,
                );
              }}
            >
              Select time →
            </button>
          </>
        )}
      </dialog>
    </section>
  );
}
