"use client";
import { useId, useRef, useState } from "react";
import {
  formDefaults,
  GROUP_TITLES,
  journeyFormFields,
  validateJourneyForm,
} from "../../lib/journey-form.mjs";
import "./journey-form.css";
const COUNTRIES = [
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Singapore",
  "United Arab Emirates",
  "Ireland",
  "New Zealand",
  "Netherlands",
  "Switzerland",
  "China",
  "Japan",
  "South Korea",
  "Nepal",
  "Pakistan",
  "Bangladesh",
  "Sri Lanka",
  "Nigeria",
  "South Africa",
  "Brazil",
  "Mexico",
];
const LENDERS = [
  "Auxilo",
  "Avanse",
  "Credila",
  "ICICI Bank",
  "IDFC FIRST Bank",
  "MPOWER Financing",
  "Prodigy Finance",
  "State Bank of India",
  "Union Bank of India",
];
const UNIVERSITIES = [
  "Arizona State University",
  "Carnegie Mellon University",
  "Cornell University",
  "Georgia Institute of Technology",
  "Massachusetts Institute of Technology",
  "Monash University",
  "New England College",
  "New York University",
  "Northeastern University",
  "Purdue University",
  "University of California, Berkeley",
  "University of Melbourne",
  "University of Southern California",
  "University of Texas at Dallas",
  "University of Toronto",
];
function SearchField({
  id,
  label,
  value,
  onChange,
  options,
  error,
  describedBy,
}) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const matches = options
    .filter((option) => option.toLowerCase().includes(value.toLowerCase()))
    .slice(0, 6);
  const choices =
    value.trim() &&
    !options.some(
      (option) => option.toLowerCase() === value.trim().toLowerCase(),
    )
      ? [...matches, value.trim()]
      : matches;
  const listId = `${id}-list`;
  function choose(choice) {
    onChange(choice);
    setOpen(false);
    setCursor(-1);
  }
  return (
    <div className="journey-search">
      <input
        id={id}
        role="combobox"
        type="text"
        autoComplete="off"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && cursor >= 0 ? `${listId}-${cursor}` : undefined
        }
        aria-invalid={!!error}
        aria-describedby={describedBy}
        value={value}
        placeholder={`Search or type ${label.toLowerCase()}`}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
          setCursor(-1);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setOpen(false);
          }
          if (["ArrowDown", "ArrowUp"].includes(event.key)) {
            event.preventDefault();
            setOpen(true);
            setCursor((current) =>
              choices.length
                ? (current +
                    (event.key === "ArrowDown" ? 1 : -1) +
                    choices.length) %
                  choices.length
                : -1,
            );
          }
          if (event.key === "Enter" && open) {
            event.preventDefault();
            if (cursor >= 0 && choices[cursor]) choose(choices[cursor]);
            else if (value.trim()) choose(value.trim());
          }
        }}
      />
      {open && (
        <ul id={listId} role="listbox" aria-label={`${label} suggestions`}>
          {choices.map((choice, index) => (
            <li
              key={choice}
              role="option"
              id={`${listId}-${index}`}
              aria-selected={cursor === index}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(choice)}
            >
              {options.includes(choice) ? choice : `Use “${choice}”`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
function Chips({ item, value, onChange, id, error, describedBy }) {
  const custom = item.custom && value && !item.options.includes(value);
  const [other, setOther] = useState(!!custom);
  return (
    <fieldset
      className="journey-field journey-field-wide"
      aria-describedby={describedBy}
      aria-invalid={!!error}
    >
      <legend>{item.label}</legend>
      <div className="journey-chips">
        {[...item.options, ...(item.custom ? ["Other"] : [])].map((option) => (
          <label
            key={option}
            className={
              option === "Other"
                ? other
                  ? "is-selected"
                  : ""
                : !other && option === value
                  ? "is-selected"
                  : ""
            }
          >
            <input
              type="radio"
              name={id}
              value={option}
              checked={option === "Other" ? other : !other && value === option}
              onChange={() => {
                setOther(option === "Other");
                onChange(option === "Other" ? "" : option);
              }}
            />
            {option}
          </label>
        ))}
      </div>
      {other && (
        <input
          aria-label={`Other ${item.label.toLowerCase()}`}
          placeholder={`Type ${item.label.toLowerCase()}`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {item.help && <small id={`${id}-help`}>{item.help}</small>}
      {error && (
        <small className="journey-field-error" id={`${id}-error`}>
          {error}
        </small>
      )}
    </fieldset>
  );
}
export default function JourneyForm({ card, onSubmitGroup, active = true }) {
  const id = useId();
  const form = useRef(null);
  const [values, setValues] = useState(() => formDefaults(card.profile));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const fields = journeyFormFields(card.section, values);
  const update = (name, value) => {
    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === "hasOtherLoans" &&
      value === "Yes" &&
      !current.liabilityIds?.length
        ? { liabilityIds: [crypto.randomUUID()] }
        : {}),
    }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  function submit(event) {
    event.preventDefault();
    const result = validateJourneyForm(card.section, values, card.profile);
    setErrors(result.errors);
    if (!result.valid) {
      requestAnimationFrame(() =>
        form.current
          ?.querySelector(
            '[aria-invalid="true"] input, input[aria-invalid="true"]',
          )
          ?.focus(),
      );
      return;
    }
    if (onSubmitGroup?.(values) !== false) setSubmitted(true);
  }
  function removeLiability(loanId) {
    setValues((current) => {
      const next = Object.fromEntries(
        Object.entries(current).filter(
          ([key]) => !key.startsWith(`liability_${loanId}_`),
        ),
      );
      return {
        ...next,
        liabilityIds: current.liabilityIds.filter((id) => id !== loanId),
      };
    });
    setErrors({});
  }
  const renderField = (item) => {
    const inputId = `${id}-${item.name}`,
      error = errors[item.name];
    const describedBy =
      [error ? `${inputId}-error` : null, item.help ? `${inputId}-help` : null]
        .filter(Boolean)
        .join(" ") || undefined;
    if (item.type === "chips")
      return (
        <Chips
          key={item.name}
          item={item}
          value={values[item.name] || ""}
          onChange={(value) => update(item.name, value)}
          id={inputId}
          error={error}
          describedBy={describedBy}
        />
      );
    return (
      <div key={item.name} className="journey-field">
        <label htmlFor={inputId}>
          {item.label}
          {item.optional && <span> (optional)</span>}
        </label>
        {item.name === "citizenship" && (
          <div
            className="journey-chips"
            role="group"
            aria-label="Common citizenships"
          >
            {[
              ["India", "Indian"],
              ["United States", "US citizen"],
              ["United Kingdom", "British"],
              ["Canada", "Canadian"],
              ["Australia", "Australian"],
            ].map(([country, label]) => (
              <label
                key={country}
                className={values.citizenship === country ? "is-selected" : ""}
              >
                <input
                  type="radio"
                  name={`${inputId}-quick-choice`}
                  value={country}
                  checked={values.citizenship === country}
                  onChange={() => update("citizenship", country)}
                />
                {label}
              </label>
            ))}
          </div>
        )}
        {item.type.endsWith("-search") ? (
          <SearchField
            id={inputId}
            label={item.label}
            value={values[item.name] || ""}
            onChange={(value) => update(item.name, value)}
            options={
              item.type === "university-search"
                ? UNIVERSITIES
                : item.type === "lender-search"
                  ? LENDERS
                  : COUNTRIES
            }
            error={error}
            describedBy={describedBy}
          />
        ) : (
          <input
            id={inputId}
            value={values[item.name] || ""}
            inputMode={item.type === "amount" ? "decimal" : "text"}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            placeholder={
              item.placeholder ||
              (item.name === "months"
                ? "For example, 6 years 6 months"
                : undefined)
            }
            onChange={(event) => update(item.name, event.target.value)}
          />
        )}
        {item.type === "university-search" && (
          <small>Search the suggestions or type any university.</small>
        )}
        {error && (
          <small className="journey-field-error" id={`${inputId}-error`}>
            {error}
          </small>
        )}
      </div>
    );
  };
  return (
    <section
      className="conversation-card journey-form-card"
      aria-label={GROUP_TITLES[card.section]}
    >
      <h2>{GROUP_TITLES[card.section]}</h2>
      {submitted || !active ? (
        <>
          <p className="conversation-card-note">
            {submitted
              ? "Details saved for this conversation."
              : "This step is no longer active."}
          </p>
          <dl className="journey-summary">
            {fields
              .filter((item) => values[item.name])
              .map((item) => (
                <div key={item.name}>
                  <dt>
                    {item.liabilityId != null
                      ? `Liability ${item.liabilityIndex + 1} · ${item.label}`
                      : item.label}
                  </dt>
                  <dd>{values[item.name]}</dd>
                </div>
              ))}
          </dl>
        </>
      ) : (
        <form ref={form} onSubmit={submit} noValidate>
          <div className="journey-form-grid">
            {fields.filter((item) => item.liabilityId == null).map(renderField)}
            {card.section === "D" && values.hasOtherLoans === "Yes" && (
              <section
                className="journey-liabilities journey-field-wide"
                aria-label="Other liabilities"
              >
                <header>
                  <h3>Other liabilities</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setValues((current) => ({
                        ...current,
                        liabilityIds: [
                          ...(current.liabilityIds || []),
                          crypto.randomUUID(),
                        ],
                      }))
                    }
                  >
                    + Add liability
                  </button>
                </header>
                {(values.liabilityIds || []).map((loanId, index) => (
                  <section
                    key={loanId}
                    className="journey-liability"
                    aria-label={`Liability ${index + 1}`}
                  >
                    <header>
                      <h4>Liability {index + 1}</h4>
                      <button
                        type="button"
                        aria-label={`Delete liability ${index + 1}`}
                        onClick={() => removeLiability(loanId)}
                      >
                        Delete
                      </button>
                    </header>
                    <div className="journey-form-grid">
                      {fields
                        .filter((item) => item.liabilityId === loanId)
                        .map(renderField)}
                    </div>
                  </section>
                ))}
                {errors.liabilities && (
                  <p className="journey-field-error" role="alert">
                    {errors.liabilities}
                  </p>
                )}
              </section>
            )}
          </div>
          {Object.values(errors).some(Boolean) && (
            <p className="journey-field-error" role="alert">
              Check the highlighted fields to continue.
            </p>
          )}
          <div className="journey-form-actions">
            <button type="submit">Continue</button>
          </div>
        </form>
      )}
    </section>
  );
}
