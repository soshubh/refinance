"use client";
import { calculateRefinanceSavings } from "../../lib/refinance-savings.mjs";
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
    "Contact details",
    [
      ["name", "Name"],
      ["phone", "Phone number"],
      ["email", "Email address"],
    ],
  ],
  [
    "Your loan",
    [
      ["lender", "Lender"],
      ["balance", "Outstanding balance"],
      ["currency", "Loan currency"],
      ["loanCountry", "Loan country"],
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
      ["annualIncome", "Annual compensation"],
      ["incomeCurrency", "Income currency"],
    ],
  ],
  [
    "Financial details",
    [
      ["credit", "Credit score"],
      ["cosigner", "Cosigner"],
      ["annualCosignerIncome", "Cosigner annual compensation"],
      ["cosignerIncomeCurrency", "Cosigner salary currency"],
      ["hasOtherLoans", "Other loan repayments"],
      ["repayment", "Payment history"],
    ],
  ],
];
function present(value) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}
function formatValue(key, value, profile) {
  const numeric = Number(value);
  if (
    [
      "balance",
      "income",
      "annualIncome",
      "annualCosignerIncome",
      "otherEmi",
    ].includes(key) &&
    Number.isFinite(numeric)
  ) {
    const currency =
      key === "balance"
        ? profile.currency
        : key === "annualCosignerIncome"
          ? profile.cosignerIncomeCurrency
          : key === "otherEmi"
            ? profile.otherEmiCurrency
            : profile.incomeCurrency;
    return isIncomeCurrency(currency)
      ? new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
          style: "currency",
          currency,
          maximumFractionDigits: 0,
        }).format(numeric)
      : new Intl.NumberFormat("en-US").format(numeric);
  }
  if (["rate", "scenarioRate"].includes(key)) return `${value}%`;
  if (["months", "scenarioMonths"].includes(key)) return `${value} months`;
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
    cosignerIncomeCurrency: INCOME_CURRENCY_OPTIONS,
    otherEmiCurrency: INCOME_CURRENCY_OPTIONS,
    hasOtherLoans: ["Yes", "No"],
    employment: [
      "Employed",
      "Full-time",
      "Offer in hand",
      "Looking for a job",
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
  contact,
  isExample = false,
  onSend,
  disabled,
  onUpdate,
}) {
  const shownProfile = {
    ...profile,
    ...(contact || {}),
    annualIncome:
      profile.income == null
        ? null
        : Math.round(profile.income * 12 * 100) / 100,
    annualCosignerIncome:
      profile.cosignerIncome == null
        ? null
        : Math.round(profile.cosignerIncome * 12 * 100) / 100,
  };
  const update = onUpdate
    ? (field, value) => {
        if (field === "annualIncome") onUpdate("income", value / 12);
        else if (field === "annualCosignerIncome")
          onUpdate("cosignerIncome", value / 12);
        else onUpdate(field, value);
      }
    : undefined;
  const scenario = profile.refinanceScenario;
  const comparison = scenario
    ? calculateRefinanceSavings(profile, scenario)
    : null;
  const money = (value) =>
    new Intl.NumberFormat(profile.currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: profile.currency,
      maximumFractionDigits: 0,
    }).format(value);
  const groups = GROUPS.map(([name, fields]) => ({
    name,
    fields: fields.filter(([key]) => present(shownProfile[key])),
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
            {isExample
              ? "A filled example of the details collected during refinancing."
              : "Captured from our conversation."}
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
                  profile={shownProfile}
                  onUpdate={
                    ["name", "phone", "email"].includes(key)
                      ? undefined
                      : update
                  }
                  disabled={disabled}
                />
              ))}
            </dl>
          </section>
        ))}
      </div>
      {profile.liabilities?.length > 0 && (
        <section className="profile-extra-section">
          <h3>Other liabilities</h3>
          <div className="profile-summary-groups">
            {profile.liabilities.map((loan, index) => (
              <section key={index}>
                <h4>Liability {index + 1}</h4>
                <dl>
                  {[
                    ["otherLoanType", "Loan type"],
                    ["otherEmi", "Monthly EMI"],
                    ["otherEmiCurrency", "EMI currency"],
                    ["otherLoanCountry", "Country"],
                  ].map(([field, label]) => (
                    <ProfileRow
                      key={field}
                      field={field}
                      label={label}
                      profile={{
                        otherLoanType: loan.type,
                        otherEmi: loan.emi,
                        otherEmiCurrency: loan.currency,
                        otherLoanCountry: loan.country,
                      }}
                      disabled={disabled}
                      onUpdate={
                        onUpdate
                          ? (field, value) => {
                              const key = {
                                otherLoanType: "type",
                                otherEmi: "emi",
                                otherEmiCurrency: "currency",
                                otherLoanCountry: "country",
                              }[field];
                              onUpdate(
                                "liabilities",
                                profile.liabilities.map((entry, i) =>
                                  i === index
                                    ? { ...entry, [key]: value }
                                    : entry,
                                ),
                              );
                            }
                          : undefined
                      }
                    />
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </section>
      )}
      {scenario && (
        <section className="profile-extra-section">
          <h3>Selected refinance scenario</h3>
          <dl>
            {[
              [
                "Refinance path",
                {
                  USD: "Stay in USD",
                  INR: "Stay in INR",
                  CONVERT: "Convert to USD",
                }[scenario.path] || scenario.path,
              ],
              ["Proposed annual rate", `${scenario.newRate}%`],
              ["Proposed tenure", `${scenario.newMonths} months`],
              ...(scenario.exchangeRate > 0
                ? [
                    [
                      "Assumed exchange rate",
                      `₹${scenario.exchangeRate} per USD`,
                    ],
                  ]
                : []),
              ...(comparison
                ? [
                    ["Estimated net savings", money(comparison.saving)],
                    [
                      "Estimated new monthly EMI",
                      money(comparison.nextMonthly),
                    ],
                  ]
                : []),
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="conversation-card-note">
            Illustrative scenario, not a lender offer.
          </p>
        </section>
      )}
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
            onSend?.(
              isExample
                ? "Check my eligibility"
                : "These captured details are correct. What is the next useful step?",
            )
          }
        >
          {isExample ? "Start my own profile" : "Confirm details"}
        </button>
      </div>
    </section>
  );
}
