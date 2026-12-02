"use client";
import { useId, useState } from "react";
import { contactPhone, DIAL_CODES } from "../../lib/contact-input.mjs";
import "./contact-login-card.css";
export default function ContactLoginCard({ card, onSend, active }) {
  const id = useId();
  const [code, setCode] = useState("+91");
  const [customCode, setCustomCode] = useState("");
  const [number, setNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const otpStep = card.phase === "otp";
  function submit(event) {
    event.preventDefault();
    if (!active || submitted) return;
    if (otpStep) {
      if (!otp.trim()) {
        setError("Enter your OTP to continue.");
        return;
      }
      setSubmitted(true);
      onSend(otp.trim());
    } else {
      const result = contactPhone(code === "other" ? customCode : code, number);
      if (result.error) {
        setError(result.error);
        return;
      }
      setSubmitted(true);
      onSend(result.phone);
    }
  }
  return (
    <section
      className="conversation-card contact-login-card"
      aria-label={otpStep ? "Enter OTP" : "Contact number"}
    >
      <h2>{otpStep ? "Enter OTP" : "Your contact number"}</h2>
      {!active || submitted ? (
        <p className="conversation-card-note">
          {otpStep ? "Code submitted." : "Phone number submitted."}
        </p>
      ) : (
        <form onSubmit={submit} noValidate>
          {otpStep ? (
            <>
              <label htmlFor={`${id}-otp`}>
                OTP
                {card.phone
                  ? ` for the number ending ${card.phone.slice(-4)}`
                  : ""}
              </label>
              <input
                id={`${id}-otp`}
                autoComplete="one-time-code"
                autoFocus
                value={otp}
                aria-invalid={!!error}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={(event) => {
                  setOtp(event.target.value);
                  setError("");
                }}
              />
            </>
          ) : (
            <>
              <div className="contact-number-fields">
                <div>
                  <label htmlFor={`${id}-code`}>Country code</label>
                  <select
                    id={`${id}-code`}
                    value={code}
                    onChange={(event) => {
                      setCode(event.target.value);
                      setError("");
                    }}
                  >
                    {DIAL_CODES.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                    <option value="other">Other country code</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={`${id}-number`}>Mobile number</label>
                  <input
                    id={`${id}-number`}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="Enter mobile number"
                    value={number}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    onChange={(event) => {
                      setNumber(event.target.value);
                      setError("");
                    }}
                  />
                </div>
              </div>
              {code === "other" && (
                <div>
                  <label htmlFor={`${id}-custom`}>Country calling code</label>
                  <input
                    id={`${id}-custom`}
                    type="tel"
                    placeholder="For example, +33"
                    value={customCode}
                    onChange={(event) => {
                      setCustomCode(event.target.value);
                      setError("");
                    }}
                  />
                </div>
              )}
            </>
          )}
          {error && (
            <p className="contact-input-error" id={`${id}-error`} role="alert">
              {error}
            </p>
          )}
          <div className="contact-login-actions">
            <button type="submit">
              {otpStep ? "Verify and continue" : "Send OTP"}
            </button>
            {otpStep && (
              <button
                type="button"
                className="contact-resend"
                onClick={() => onSend("Resend OTP")}
              >
                Resend OTP
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
