"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export const SESSION_KEY = "gradright.contact";
export default function PhoneForm({
  onComplete,
  submitLabel = "Continue to chat",
}) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("+91");
  const [error, setError] = useState("");
  function submit(event) {
    event.preventDefault();
    const digits = phone.replace(/[\s()-]/g, "");
    if (
      !/^\d{7,14}$/.test(digits) ||
      (country === "+91" && !/^[6-9]\d{9}$/.test(digits)) ||
      (country === "+1" && digits.length !== 10) ||
      (country + digits).length > 16
    ) {
      setError("Enter a valid contact number for your selected country.");
      return;
    }
    try {
      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ phone: country + digits }),
      );
    } catch {
      setError("Allow browser session storage to continue.");
      return;
    }
    if (onComplete) onComplete({ phone: country + digits });
    else router.push("/chat");
  }
  return (
    <form onSubmit={submit} className="phone-form">
      <label htmlFor="phone">Contact number</label>
      <div className="phone-input">
        <select
          aria-label="Country calling code"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        >
          <option value="+91">India +91</option>
          <option value="+1">US / Canada +1</option>
          <option value="+44">UK +44</option>
          <option value="+61">Australia +61</option>
        </select>
        <input
          autoFocus
          id="phone"
          type="tel"
          autoComplete="tel-national"
          inputMode="tel"
          placeholder="Your mobile number"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setError("");
          }}
          required
          maxLength={20}
          aria-invalid={!!error}
          aria-describedby={error ? "phone-error" : undefined}
        />
      </div>
      {error && (
        <p role="alert" id="phone-error" className="form-error">
          {error}
        </p>
      )}
      <button className="button primary" type="submit">
        {submitLabel} <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
