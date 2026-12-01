import { normaliseBookingPhone } from "./call-booking.mjs";
export function isPersonalResultRequest(text) {
  return /\b(compare|comparison|savings?|offers?)\b/i.test(text);
}
export function prototypeLoginStep(state, text) {
  if (
    /^(cancel|stop)$/i.test(text.trim()) ||
    (state.optional && /^skip(?: for now)?$/i.test(text.trim()))
  )
    return {
      state: { phase: null },
      cancelled: true,
      reply: "Login cancelled. You can keep chatting without logging in.",
    };
  if (!state.optional && /^skip(?: for now)?$/i.test(text.trim())) return {state,reply:"Login is required to view this comparison. Enter your phone number and OTP, or type cancel to keep chatting."};
  if (state.phase === "phone") {
    const phone = normaliseBookingPhone(text);
    return phone
      ? {
          state: { ...state, phase: "otp", phone },
          reply: "Enter your OTP to continue.",
          suggestions: [],
        }
      : {
          state,
          reply:
            "Enter your phone number with its country code, such as +91 or +1.",
        };
  }
  if (state.phase === "otp") {
    if (!text.trim() || /^resend(?: otp)?$/i.test(text.trim()))
      return {
        state,
        reply: "Enter your OTP to continue.",
        suggestions: [],
      };
    return {
      state: { phase: null },
      contact: {
        phone: state.phone,
        prototype: true,
        prototypeLogin: true,
        verified: false,
      },
      reply: "You’re logged in.",
    };
  }
  return null;
}
