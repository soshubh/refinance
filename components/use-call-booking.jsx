"use client";
import { bookingDatePrompt } from "../lib/booking-availability.mjs";
import { useRef } from "react";
import {
  isCallBookingRequest,
  prototypeBookingStep,
  normaliseBookingPhone,
} from "../lib/call-booking.mjs";
export default function useCallBooking({
  setMessages,
  setFollowups,
  prototype = false,
  contact,
  onDemoContact,
  onBooking,
}) {
  const state = useRef({ phase: null, phone: null });
  const busy = useRef(false);
  async function handle(text) {
    if (!isCallBookingRequest(text) && !state.current.phase) return false;
    if (busy.current) return true;
    const current = state.current;
    const cancel = /^(cancel|stop|back|cancel booking)$/i.test(text.trim());
    const privateInput = current.phase === "otp" || current.phase === "phone";
    const visibleText =
      current.phase === "otp" &&
      !/^(cancel|stop|back|resend(?: otp)?)$/i.test(text.trim())
        ? "••••••"
        : privateInput && normaliseBookingPhone(text)
          ? `Phone ending ${normaliseBookingPhone(text).slice(-4)}`
          : text;
    setMessages((messages) => [
      ...messages,
      { role: "user", text: visibleText },
    ]);
    setFollowups([]);
    const reply = (text, emphasis = []) => {
      setMessages((messages) => [
        ...messages,
        {
          role: "assistant",
          text,
          reply: text,
          emphasis,
          card: ["phone", "otp"].includes(state.current.phase)
            ? {
                type: "contact-login",
                phase: state.current.phase,
                phone: state.current.phone,
              }
            : null,
        },
      ]);
      return true;
    };
    if (cancel) {
      state.current = { phase: null, phone: null };
      return reply("Call booking cancelled. What would you like help with?");
    }
    if (!current.phase || isCallBookingRequest(text)) {
      if (prototype) {
        state.current = {
          phase: "date",
          phone: contact?.prototypeLogin ? contact.phone : null,
        };
        const prompt = bookingDatePrompt();
        setFollowups(prompt.suggestions);
        return reply(prompt.reply);
      }
      state.current = { phase: "phone", phone: null };
      return reply(
        prototype
          ? "What phone number should we use for your call? Include the country code, such as +91 or +1."
          : "What phone number should we use for your call? Include the country code, such as +91 or +1. We’ll verify it with an OTP.",
      );
    }
    if (prototype) {
      const result = prototypeBookingStep(current, text);
      if (result) {
        state.current = result.state;
        if (result.demoContact) onDemoContact?.(result.demoContact);
        if (result.booking) onBooking?.(result.booking);
        setFollowups(result.suggestions || []);
        return reply(result.reply, result.emphasis);
      }
    }
    if (current.phase === "availability") {
      state.current = { phase: null, phone: null };
      return reply(
        "Thanks. Your phone is verified. Scheduling is currently unavailable, so no call has been booked. Please try again later.",
      );
    }
    const resend = /^resend(?: otp)?$/i.test(text.trim());
    const phone =
      current.phase === "phone" ? normaliseBookingPhone(text) : current.phone;
    if (!phone)
      return reply(
        "Please enter your phone number with the country code, for example +91 followed by your number. Type cancel to leave booking.",
      );
    if (current.phase === "otp" && !resend && !/^\d{4,10}$/.test(text.trim()))
      return reply(
        "Enter the OTP you received, or type resend OTP. You can also type cancel.",
      );
    busy.current = true;
    try {
      const response = await fetch("/api/booking/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          current.phase === "phone" || resend
            ? { action: "send", phone }
            : { action: "verify", code: text.trim() },
        ),
      });
      const result = await response.json();
      if (!response.ok)
        return reply(
          result.error ||
            "Phone verification is unavailable. Please try again.",
        );
      if (result.verified) {
        state.current = { phase: "availability", phone: null };
        return reply(
          "Your phone number is verified. What date and time work for your call, and what time zone should we use?",
        );
      }
      state.current = { phase: "otp", phone };
      return reply(
        "Enter the OTP sent to your phone number. Type resend OTP if you need a new code.",
      );
    } catch {
      return reply(
        "Phone verification is unavailable. Please try again later, or type cancel.",
      );
    } finally {
      busy.current = false;
    }
  }
  return handle;
}
