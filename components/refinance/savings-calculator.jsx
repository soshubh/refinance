"use client";
import { useId, useState } from "react";
import { calculateRefinanceSavings } from "../../lib/refinance-savings.mjs";
import "./savings-calculator.css";
export default function SavingsCalculator({
  profile,
  onSend,
  onContinue,
  active = true,
}) {
  const id = useId();
  const [balance, setBalance] = useState(String(profile.balance));
  const [currency, setCurrency] = useState(profile.currency);
  const [displayCurrency, setDisplayCurrency] = useState(profile.currency);
  const [rate, setRate] = useState(String(profile.rate));
  const [months, setMonths] = useState(String(profile.months));
  const [path, setPath] = useState(profile.currency);
  const [newRate, setNewRate] = useState(
    profile.currency === "INR" ? "9.99" : "5",
  );
  const [newMonths, setNewMonths] = useState("84");
  const [fx, setFx] = useState("");
  const [notice, setNotice] = useState("");
  const [continued, setContinued] = useState(false);
  const loan = {
    balance: Number(balance),
    rate: Number(rate),
    months: Number(months),
    currency,
  };
  const scenario = {
    path,
    newRate: Number(newRate),
    newMonths: Number(newMonths),
    exchangeRate: Number(fx),
  };
  const validInput = [balance, rate, months, newRate, newMonths].every(
    (value) => value.trim(),
  );
  const result = validInput ? calculateRefinanceSavings(loan, scenario) : null;
  const currentResult = validInput
    ? calculateRefinanceSavings(loan, { ...scenario, path: currency })
    : null;
  const needsFX = path === "CONVERT" || displayCurrency !== currency;
  const displayValid = displayCurrency === currency || Number(fx) > 0;
  const format = (value, code = displayCurrency) => {
    const multiplier =
      code === currency ? 1 : currency === "USD" ? Number(fx) : 1 / Number(fx);
    return new Intl.NumberFormat(code === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: code,
      maximumFractionDigits: 0,
    }).format(value * multiplier);
  };
  function switchCurrency(next) {
    if (next === currency) return;
    if (!(Number(fx) > 0)) {
      setNotice(
        "Enter an INR-per-USD exchange rate before converting the outstanding balance.",
      );
      return;
    }
    setBalance(
      String(
        currency === "USD"
          ? Number(balance) * Number(fx)
          : Number(balance) / Number(fx),
      ),
    );
    setCurrency(next);
    setDisplayCurrency(next);
    setPath(next);
    setNotice("");
  }
  const toggle = (label, selected, callback) => (
    <div className="savings-currency" role="group" aria-label={label}>
      {["INR", "USD"].map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={selected === code}
          onClick={() => callback(code)}
        >
          {code}
        </button>
      ))}
    </div>
  );
  return (
    <section
      className="conversation-card savings-calculator"
      aria-label="Refinance savings calculator"
    >
      <h2>See how much you could save</h2>
      <div className="savings-calculator-layout">
        <div className="savings-controls">
          <header>
            <h3>Your current loan</h3>
            {toggle("Current loan currency", currency, switchCurrency)}
          </header>
          <div className="savings-current-fields">
            {[
              [
                "balance",
                "Outstanding amount",
                balance,
                setBalance,
                1,
                1e9,
                "any",
              ],
              [
                "rate",
                "Current annual interest rate (%)",
                rate,
                setRate,
                0,
                50,
                "0.01",
              ],
              [
                "months",
                "Remaining tenure (months)",
                months,
                setMonths,
                1,
                600,
                "1",
              ],
            ].map(([key, label, value, setter, min, max, step]) => (
              <label key={key} htmlFor={`${id}-${key}`}>
                {label}
                <input
                  id={`${id}-${key}`}
                  type="number"
                  min={min}
                  max={max}
                  step={step}
                  value={value}
                  onChange={(event) => setter(event.target.value)}
                />
              </label>
            ))}
          </div>
          <div className="savings-current-emi">
            <span>Your current EMI</span>
            <strong>
              {currentResult
                ? format(currentResult.currentMonthly, currency)
                : "—"}
            </strong>
          </div>
          <h3>Choose refinance path</h3>
          <div
            className="savings-paths"
            role="group"
            aria-label="Refinance path"
          >
            {[
              ["USD", "Stay in USD"],
              ["CONVERT", "Convert to USD"],
              ["INR", "Stay in INR"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                disabled={
                  currency === "USD" ? value !== "USD" : value === "USD"
                }
                aria-pressed={path === value}
                onClick={() => setPath(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="savings-sliders">
            <label htmlFor={`${id}-new-months`}>
              New tenure{" "}
              <output>
                {Math.floor(Number(newMonths) / 12)} yrs{" "}
                {Number(newMonths) % 12 ? `${Number(newMonths) % 12} mos` : ""}
              </output>
              <input
                id={`${id}-new-months`}
                type="range"
                min="12"
                max="180"
                step="1"
                value={newMonths}
                onChange={(event) => setNewMonths(event.target.value)}
              />
              <small>1 year–15 years</small>
            </label>
            <label htmlFor={`${id}-new-rate`}>
              New annual rate <output>{Number(newRate).toFixed(2)}%</output>
              <input
                id={`${id}-new-rate`}
                type="range"
                min="0"
                max="20"
                step="0.01"
                value={newRate}
                onChange={(event) => setNewRate(event.target.value)}
              />
              <small>0%–20% · adjust an illustrative rate</small>
            </label>
          </div>
          {(needsFX || notice) && (
            <label className="savings-fx" htmlFor={`${id}-fx`}>
              Exchange rate · INR per USD
              <input
                id={`${id}-fx`}
                type="number"
                min="0.01"
                step="any"
                placeholder="Enter your assumed exchange rate"
                value={fx}
                onChange={(event) => {
                  setFx(event.target.value);
                  setNotice("");
                }}
              />
              <small>Your entered assumption, not a live exchange rate.</small>
            </label>
          )}
          {notice && (
            <p role="status" className="conversation-card-note">
              {notice}
            </p>
          )}
        </div>
        <div className="savings-results">
          <header>
            <span>
              {result && result.saving < 0
                ? "Estimated additional cost"
                : "You could save"}
            </span>
            {toggle(
              "Savings display currency",
              displayCurrency,
              setDisplayCurrency,
            )}
          </header>
          {result && displayValid ? (
            <>
              <strong className="savings-total" aria-live="polite">
                {format(Math.abs(result.saving))}
              </strong>
              <p className="conversation-card-note">
                New tenure: {Number(newMonths)} months · Rate:{" "}
                {Number(newRate).toFixed(2)}%
              </p>
              <div className="savings-highlights">
                <span>
                  {result.monthsSaved >= 0
                    ? `${result.monthsSaved} fewer months`
                    : `${-result.monthsSaved} extra months`}
                </span>
                {result.currentInterest > 0 && (
                  <span>
                    {Math.round(
                      (Math.abs(result.currentInterest - result.newInterest) /
                        result.currentInterest) *
                        100,
                    )}
                    %{" "}
                    {result.newInterest <= result.currentInterest
                      ? "less"
                      : "more"}{" "}
                    interest
                  </span>
                )}
              </div>
              <dl className="savings-comparison">
                {[
                  ["Monthly EMI", result.currentMonthly, result.nextMonthly],
                  [
                    "Total interest payable",
                    result.currentInterest,
                    result.newInterest,
                  ],
                  [
                    "Total amount payable",
                    result.currentTotal,
                    result.newTotal,
                  ],
                ].map(([label, before, after]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      <del>{format(before)}</del>
                      <strong>{format(after)}</strong>
                    </dd>
                  </div>
                ))}
                <div>
                  <dt>
                    Monthly EMI{" "}
                    {result.monthlySaving >= 0 ? "savings" : "increase"}
                  </dt>
                  <dd>
                    <strong>{format(Math.abs(result.monthlySaving))}</strong>
                  </dd>
                </div>
              </dl>
            </>
          ) : (
            <p role="status">
              {needsFX && !(Number(fx) > 0)
                ? "Enter an exchange rate to calculate this conversion."
                : "Enter a positive balance, rates from 0–50%, and a remaining tenure from 1–600 whole months."}
            </p>
          )}
          <p className="conversation-card-note">
            Illustrative estimate, not a lender offer. Assumes fixed rates,
            equal monthly payments, and no additional fees. Currency conversion
            uses your entered exchange rate throughout; future exchange-rate
            changes affect actual costs.
          </p>
          <div className="savings-actions">
            <button
              disabled={!result || !displayValid || !active || continued}
              onClick={() => {
                if (onContinue) {
                  if (onContinue(loan, scenario) !== false) setContinued(true);
                } else onSend("Continue to eligibility");
              }}
            >
              {continued ? "Journey continued" : "Start your journey"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
