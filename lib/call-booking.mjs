import {
  bookingToday,
  parseBookingDate,
  formatBookingDate,
  parseBookingTime,
  formatBookingTime,
  availableBookingTimes,
  bookingDatePrompt,
} from "./booking-availability.mjs";
export function isCallBookingRequest(text) {
  return /\b(book|schedule|arrange|request)\b.{0,30}\b(call|appointment|consultation)\b|\btalk to (?:an? )?advisor\b/i.test(
    text,
  );
}
export function normaliseBookingPhone(text) {
  const phone = text.replace(/[\s()-]/g, "");
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
}

export const DEMO_OTP = "123456";
export function prototypeBookingStep(state, text, now = new Date()) {
  const value = text.trim();
  if (state.phase === "phone") {
    const phone = normaliseBookingPhone(value);
    if (!phone)
      return {
        state,
        reply: "Enter your number with its country code, such as +91 or +1.",
      };
    return {
      state: { ...state, phase: "otp", phone },
      reply: "Enter your OTP to continue.",
      suggestions: [],
    };
  }
  if (state.phase === "otp") {
    if (/^resend(?: otp)?$/i.test(value))
      return {
        state,
        reply: "Enter your OTP to continue.",
        suggestions: [],
      };
    if (!value)
      return {
        state,
        reply: "Enter your OTP to continue.",
        suggestions: [],
      };
    if (state.selectedTime && state.date) {
      const resumed = prototypeBookingStep(
        { ...state, phase: "time" },
        state.selectedTime,
        now,
      );
      return {
        ...resumed,
        demoContact: { phone: state.phone, prototype: true, verified: false },
      };
    }
    return {
      state: { ...state, phase: "date" },
      ...bookingDatePrompt(),
      demoContact: { phone: state.phone, prototype: true, verified: false },
    };
  }
  if (state.phase === "date" || state.phase === "availability") {
    const date = parseBookingDate(value, now);
    if (!date || date < bookingToday(now))
      return {
        state,
        reply: "Choose today or a future date, such as 12 December.",
        suggestions: ["Today", "Tomorrow"],
      };
    const times = availableBookingTimes(date, now);
    if (!times.length)
      return {
        state: { ...state, phase: "date" },
        reply:
          "There are no working-hour slots left on that date. What other date would you prefer?",
        suggestions: ["Tomorrow"],
      };
    return {
      state: { ...state, phase: "time", date },
      reply: `${formatBookingDate(date)} works. What time would you prefer? Choose an upcoming slot between 9 AM and 6 PM IST.`,
      suggestions: times,
    };
  }
  if (state.phase === "time") {
    if (/change date/i.test(value))
      return { state: { ...state, phase: "date" }, ...bookingDatePrompt() };
    const minutes = parseBookingTime(value);
    const times = availableBookingTimes(state.date, now);
    const selected = minutes == null ? null : formatBookingTime(minutes);
    if (!selected || !times.includes(selected))
      return {
        state,
        reply:
          "Choose an upcoming half-hour slot during working hours, 9 AM–6 PM IST.",
        suggestions: times.length ? [...times, "Change date"] : ["Change date"],
      };
    if (!state.phone)
      return {
        state: { ...state, selectedTime: selected, phase: "phone" },
        reply: `You selected ${formatBookingDate(state.date)} at ${selected} IST. Log in to confirm your call request. What phone number should we use, including the country code?`,
        suggestions: [],
      };
    const dateLabel = formatBookingDate(state.date);
    return {
      state: { phase: null, phone: null },
      reply: `Ananya Mehta, your refinancing advisor, is assigned to your call request for ${dateLabel} at ${selected} IST. She’ll call your number ending ${state.phone.slice(-4)} at that time.`,
      emphasis: [
        "Ananya Mehta",
        dateLabel,
        `${selected} IST`,
        state.phone.slice(-4),
      ],
      booking: {
        id: crypto.randomUUID(),
        advisor: "Ananya Mehta",
        date: state.date,
        time: `${dateLabel} · ${selected}`,
        timezone: "IST",
        status: "Call requested",
        prototype: true,
      },
      suggestions: [
        "Check my eligibility",
        "Calculate my savings",
        "Grads like you, who saved",
      ],
    };
  }
  return null;
}
