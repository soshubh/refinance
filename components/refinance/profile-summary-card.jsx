"use client";
import {
  INCOME_CURRENCY_OPTIONS,
  isIncomeCurrency,
} from "../../lib/income-currency.mjs";
import { useId, useRef, useState } from "react";
import {
  validateProfileEdit,
  PROFILE_NUMBER_FIELDS,
} from "../../lib/profile-edit.mjs";
const GROUPS = [
  [
    "Your loan",
    [
      ["lender", "Lender"],
      ["balance", "Outstanding balance"],
      ["currency", "Loan currency"],
      ["rate", "Interest rate"],
      ["months", "Remaining tenure"],
      ["interestType", "Rate type"],
    ],
  ],
  [
    "About you",
    [
      ["citizenship", "Citizenship"],
      ["residence", "Residence"],
      ["visa", "Visa / residency"],
      ["visaExpiry", "Authorisation expiry"],
    ],
  ],
  [
    "Education & work",
    [
      ["university", "University"],
      ["degree", "Degree"],
      ["graduation", "Graduation"],
      ["employment", "Employment"],
      ["employer", "Employer"],
      ["income", "Monthly income"],
      ["incomeCurrency", "Income currency"],
    ],
  ],
  [
    "Financial details",
    [
      ["credit", "Credit score"],
      ["cosigner", "Co-signer"],
      ["repayment", "Payment history"],
    ],
  ],
];
function present(value) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}
function formatValue(key, value, profile) {
  const numeric = Number(value);
  if (["balance", "income"].includes(key) && Number.isFinite(numeric)) {
    const currency =
      key === "balance" ? profile.currency : profile.incomeCurrency;
    return isIncomeCurrency(currency)
      ? new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
          style: "currency",
          currency,
          maximumFractionDigits: 0,
        }).format(numeric)
      : new Intl.NumberFormat("en-US").format(numeric);
  }
  if (key === "rate") return `${value}%`;
  if (key === "months") return `${value} months`;
  return String(value);
}
function ProfileRow({ field, label, profile, onUpdate, disabled }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const id = useId();
  const editButton = useRef(null);
  const options = {
    currency: ["USD", "INR"],
    incomeCurrency: INCOME_CURRENCY_OPTIONS,
    employment: [
      "Employed",
      "Full-time",
      "Part-time",
      "Self-employed",
      "Studying",
      "Unemployed",
    ],
    interestType: ["Fixed", "Variable"],
    cosigner: ["Yes", "No", "Not sure"],
  }[field];
  const close = () => {
    setEditing(false);
    setError("");
    requestAnimationFrame(() => editButton.current?.focus());
  };
  return (
    <div className="profile-edit-row">
      <dt>{label}</dt>
      <dd>
        {editing ? (
          <form
            className="profile-inline-editor"
            onSubmit={(event) => {
              event.preventDefault();
              const result = validateProfileEdit(field, draft);
              if (result.error) {
                setError(result.error);
                return;
              }
              onUpdate(field, result.value);
              close();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                close();
              }
            }}
          >
            <label htmlFor={id} className="visually-hidden">
              {label}
            </label>
            {options ? (
              <select
                autoFocus
                id={id}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              >
                {!options.includes(draft) && (
                  <option value={draft}>{draft}</option>
                )}
                {options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            ) : (
              <input
                autoFocus
                id={id}
                type={
                  PROFILE_NUMBER_FIELDS.includes(field) && field !== "months"
                    ? "number"
                    : "text"
                }
                step={["months", "credit"].includes(field) ? "1" : "any"}
                value={draft}
                maxLength={160}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setError("");
                }}
                aria-invalid={!!error}
                aria-describedby={error ? id + "-error" : undefined}
              />
            )}
            <div>
              <button type="submit">Save</button>
              <button type="button" onClick={close}>
                Cancel
              </button>
            </div>
            {error && (
              <p id={id + "-error"} role="alert">
                {error}
              </p>
            )}
          </form>
        ) : (
          <>
            <span>{formatValue(field, profile[field], profile)}</span>
            {onUpdate && (
              <button
                ref={editButton}
                type="button"
                className="profile-field-edit"
                disabled={disabled}
                aria-label={`Edit ${label}`}
                onClick={() => {
                  setDraft(String(profile[field]));
                  setError("");
                  setEditing(true);
                }}
              >
                Edit
              </button>
            )}
          </>
        )}
      </dd>
    </div>
  );
}
export default function ProfileSummaryCard({
  profile,
  onSend,
  disabled,
  onUpdate,
}) {
  const groups = GROUPS.map(([name, fields]) => ({
    name,
    fields: fields.filter(([key]) => present(profile[key])),
  })).filter((group) => group.fields.length);
  return (
    <section
      className="conversation-card profile-summary-card"
      aria-label="Captured details"
    >
      <header className="response-card-header">
        <div>
          <h2>Your refinancing profile</h2>
          <p className="conversation-card-note">
            Captured from our conversation.
          </p>
        </div>
        <span className="response-card-tag">For your review</span>
      </header>
      {present(profile.goal) && (
        <dl className="profile-goal">
          <ProfileRow
            field="goal"
            label="Your goal"
            profile={profile}
            onUpdate={onUpdate}
            disabled={disabled}
          />
        </dl>
      )}
      <div className="profile-summary-groups">
        {groups.map((group) => (
          <section key={group.name}>
            <h3>{group.name}</h3>
            <dl>
              {group.fields.map(([key, label]) => (
                <ProfileRow
                  key={key}
                  field={key}
                  label={label}
                  profile={profile}
                  onUpdate={onUpdate}
                  disabled={disabled}
                />
              ))}
            </dl>
          </section>
        ))}
      </div>
      {!groups.length && !present(profile.goal) && (
        <p className="conversation-card-note">
          Your details will appear here as you share them.
        </p>
      )}
      <div className="conversation-card-actions response-card-footer">
        <button
          className="response-primary-action"
          disabled={disabled}
          onClick={() =>
            onSend(
              "These captured details are correct. What is the next useful step?",
            )
          }
        >
          Confirm details →
        </button>
      </div>
    </section>
  );
}
