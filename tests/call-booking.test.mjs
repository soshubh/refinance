import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "../app/api/booking/verify/route.js";
import {
  isCallBookingRequest,
  normaliseBookingPhone,
} from "../lib/call-booking.mjs";
const request = (body, cookie) =>
  new Request("http://localhost/api/booking/verify", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify(body),
  });
test("booking requests bypass intake and phone numbers require country codes", () => {
  assert(isCallBookingRequest("Book a call"));
  assert(isCallBookingRequest("I would like to talk to an advisor."));
  assert(!isCallBookingRequest("Check my eligibility"));
  assert.equal(normaliseBookingPhone("+1 (202) 555-0100"), "+12025550100");
  assert.equal(normaliseBookingPhone("1234567890"), null);
});
test("OTP is unavailable without credentials and only provider-approved codes verify", async () => {
  const names = [
    "TWILIO_ACCOUNT_SID",
    "TWILIO_AUTH_TOKEN",
    "TWILIO_VERIFY_SERVICE_SID",
    "AUTH_SESSION_SECRET",
  ];
  const original = names.map((name) => process.env[name]);
  const fetch = globalThis.fetch;
  try {
    names.forEach((name) => delete process.env[name]);
    assert.equal(
      (await POST(request({ action: "send", phone: "+12025550100" }))).status,
      503,
    );
    names.forEach(
      (name) =>
        (process.env[name] =
          name === "AUTH_SESSION_SECRET" ? "s".repeat(32) : "test-placeholder"),
    );
    let calls = 0;
    globalThis.fetch = async () => {
      calls++;
      return Response.json({ status: "pending" });
    };
    const sent = await POST(request({ action: "send", phone: "+12025550100" }));
    assert.equal(sent.status, 200);
    const cookie = sent.headers.get("set-cookie").split(";")[0];
    assert(cookie.startsWith("booking_challenge="));
    const rejected = await POST(
      request({ action: "verify", code: "123456" }, cookie),
    );
    assert.equal(rejected.status, 400);
    globalThis.fetch = async () => Response.json({ status: "approved" });
    const verified = await POST(
      request({ action: "verify", code: "123456" }, cookie),
    );
    assert.equal(verified.status, 200);
    assert.equal((await verified.json()).verified, true);
    assert.match(verified.headers.get("set-cookie"), /booking_session=/);
    const tampered = await POST(
      request({ action: "verify", code: "123456" }, cookie + "tampered"),
    );
    assert.equal(tampered.status, 400);
  } finally {
    globalThis.fetch = fetch;
    names.forEach((name, index) =>
      original[index] === undefined
        ? delete process.env[name]
        : (process.env[name] = original[index]),
    );
  }
});

test("prototype logs in after OTP, then collects date and working-hour time", async () => {
  const { prototypeBookingStep } = await import("../lib/call-booking.mjs");
  const now = new Date("2026-11-30T10:15:00Z");
  let result = prototypeBookingStep({ phase: "phone" }, "+12025550100", now);
  assert.equal(result.state.phase, "otp");
  assert.deepEqual(result.suggestions, []);
  result = prototypeBookingStep(result.state, "anything", now);
  assert.equal(result.state.phase, "date");
  assert.equal(result.demoContact.verified, false);
  result = prototypeBookingStep(result.state, "12th December", now);
  assert.equal(result.state.phase, "time");
  assert.equal(result.state.date, "2026-12-12");
  const invalid = prototypeBookingStep(result.state, "12 am", now);
  assert.equal(invalid.state.phase, "time");
  result = prototypeBookingStep(result.state, "12 pm", now);
  assert.equal(result.booking.prototype, true);
  assert.equal(result.state.phase, null);
  assert.match(result.reply, /Ananya Mehta/);
  assert.equal(result.booking.timezone, "IST");
});

test("slot-first booking waits for login and resumes the selected time after OTP", async () => {
  const { prototypeBookingStep } = await import("../lib/call-booking.mjs");
  const now = new Date("2026-12-01T04:00:00Z");
  let result = prototypeBookingStep(
    { phase: "date", phone: null },
    "12 December",
    now,
  );
  result = prototypeBookingStep(result.state, "12 pm", now);
  assert.equal(result.state.phase, "phone");
  assert.equal(result.booking, undefined);
  result = prototypeBookingStep(result.state, "+1 202 555 0100", now);
  assert.equal(result.state.selectedTime, "12:00 PM");
  result = prototypeBookingStep(result.state, "any otp", now);
  assert.equal(result.booking.date, "2026-12-12");
  assert.equal(result.demoContact.phone, "+12025550100");
  assert.match(result.reply, /12:00 PM/);
});
