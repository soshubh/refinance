"use client";
import { useEffect, useRef, useState } from "react";
export default function AccountPanel({
  view,
  contact,
  profile,
  messages,
  onSave,
  onClose,
  documentCount,
  bookings = [],
  documentNames = [],
}) {
  const dialog = useRef(null);
  const [name, setName] = useState(contact.name || "");
  const [email, setEmail] = useState(contact.email || "");
  const [phone, setPhone] = useState(contact.phone || "");
  const [error, setError] = useState("");
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  const files = messages.flatMap((message) => message.attachments || []);
  const estimate = [...messages]
    .reverse()
    .find((message) => message.card?.type === "savings")?.card;
  const details = [
    ["Lender", profile.lender],
    ["Remaining tenure", profile.months ? `${profile.months} months` : null],
    ["Goal", profile.goal],
    ["Citizenship", profile.citizenship],
    ["Residence", profile.residence],
    ["Visa / residency", profile.visa],
    ["University", profile.university],
    ["Degree", profile.degree],
    ["Employment", profile.employment],
  ];
  const names = [
    ...documentNames,
    ...files.map((item) => (item.file || item).name),
  ];
  function save(event) {
    event.preventDefault();
    if (!/^\+[1-9]\d{7,14}$/.test(phone.replace(/[\s()-]/g, ""))) {
      setError("Enter a valid contact number including country code.");
      return;
    }
    try {
      onSave({
        name: name.trim(),
        email: email.trim(),
        phone: phone.replace(/[\s()-]/g, ""),
      });
      setError("");
    } catch {
      setError(
        "Could not save your details. Please allow browser session storage.",
      );
    }
  }
  return (
    <dialog
      className={`account-panel ${view === "dashboard" ? "account-dashboard" : ""}`}
      ref={dialog}
      aria-labelledby="account-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
    >
      <header className="account-panel-header">
        <div>
          <h2 id="account-title">
            {view === "profile" ? "Your profile" : "Your dashboard"}
          </h2>
          {view === "profile" && <p>Your personal and contact details.</p>}
        </div>
        {view === "profile" && (
          <button
            className="composer-icon-button"
            aria-label="Close account panel"
            onClick={onClose}
          >
            ×
          </button>
        )}
      </header>
      {view === "profile" ? (
        <form className="account-form" onSubmit={save}>
          <label>
            Full name
            <input
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              maxLength={120}
            />
          </label>
          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@gmail.com"
              maxLength={254}
            />
          </label>
          <label>
            Contact number
            <input
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
          </label>
          {error && (
            <p role="alert" className="composer-error">
              {error}
            </p>
          )}
          <div className="account-form-actions">
            <button type="button" className="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button primary">Save details</button>
          </div>
        </form>
      ) : (
        <div className="dashboard-content">
          <div className="dashboard-stats">
            <div>
              <span>Loan balance</span>
              <strong>
                {profile.balance && profile.currency
                  ? new Intl.NumberFormat(
                      profile.currency === "INR" ? "en-IN" : "en-US",
                      {
                        style: "currency",
                        currency: profile.currency,
                        maximumFractionDigits: 0,
                      },
                    ).format(profile.balance)
                  : "Not shared yet"}
              </strong>
            </div>
            <div>
              <span>Current interest</span>
              <strong>
                {profile.rate !== null ? `${profile.rate}%` : "Not shared yet"}
              </strong>
            </div>
            <div>
              <span>Documents attached</span>
              <strong>{documentCount ?? files.length}</strong>
            </div>
          </div>
          <section className="dashboard-plain-section">
            <h3>Profile details</h3>
            <dl>
              {details
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
          </section>
          <section className="dashboard-plain-section">
            <h3>Latest comparison</h3>
            {estimate ? (
              <p>
                {estimate.scenario.rate}% over {estimate.scenario.months} months
                ·{" "}
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: estimate.currency,
                  maximumFractionDigits: 0,
                }).format(estimate.result.saving)}{" "}
                estimated net savings
              </p>
            ) : (
              <p>No saved comparison yet.</p>
            )}
          </section>
          <section className="dashboard-plain-section">
            <h3>Documents</h3>
            {names.length ? (
              names.map((name, index) => (
                <p key={`${name}-${index}`}>
                  {name} · attached, awaiting review
                </p>
              ))
            ) : (
              <p>No documents attached yet.</p>
            )}
          </section>
          <section className="dashboard-plain-section">
            <h3>Booking history</h3>
            {bookings.length ? (
              bookings.map((booking) => (
                <p key={booking.id}>
                  {booking.advisor} · {booking.time} {booking.timezone} ·{" "}
                  {booking.status}
                </p>
              ))
            ) : (
              <p>No advisor times selected yet.</p>
            )}
          </section>
        </div>
      )}
    </dialog>
  );
}
