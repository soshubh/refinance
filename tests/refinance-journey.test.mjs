import test from "node:test";
import assert from "node:assert/strict";
import { journeyReply, JOURNEY_OPTIONS } from "../lib/refinance-journey.mjs";
const session = (initial = {}) => {
  let profile = initial,
    state = {};
  return (text, loggedIn = false) => {
    const result = journeyReply(text, profile, state, { loggedIn });
    assert.ok(result);
    profile = result.profile;
    state = result.state;
    return result;
  };
};
test("five entry points and stories include published case studies and follow-ups", () => {
  assert.equal(JOURNEY_OPTIONS.length, 5);
  for (const text of ["How refinancing works?", "Grads like you, who saved"]) {
    const r = journeyReply(text, {});
    assert.equal(r.card.cases, true);
    assert.ok(r.card.actions.includes("Calculate my savings"));
  }
});
test("savings begins with B, exposes calculator, then A, login, E2, lender, liabilities and documents", () => {
  const send = session();
  assert.equal(send("Calculate my savings").state.journey.field, "balance");
  send("20 lakh INR");
  send("12%");
  const calculator = send("6 years 6 months");
  assert.equal(calculator.card.type, "calculator");
  assert.equal(calculator.profile.months, 78);
  assert.equal(
    send("Continue to eligibility").state.journey.field,
    "residence",
  );
  send("India");
  send("Indian");
  send("Full-time");
  send("INR 1 lakh monthly");
  // Indian income is not compared to the USD threshold without conversion.
  const gate = send("Continue");
  assert.equal(gate.requiresLogin, true);
  assert.equal(send("Continue", true).card.type, "similar-profiles");
  assert.equal(
    send("Continue with lender details", true).state.journey.field,
    "lender",
  );
  send("SBI", true);
  send("Yes", true);
  send("INR 10000", true);
  send("Car loan", true);
  assert.equal(send("India", true).card.type, "review-status");
  assert.equal(send("Prepare my documents", true).card.type, "documents");
});
test("eligibility uses US visa branch and annual USD salary threshold for cosigner", () => {
  const send = session();
  send("Check my eligibility");
  send("USA");
  send("Indian");
  assert.equal(send("H-1B").state.journey.field, "employment");
  send("Offer in hand");
  assert.equal(send("USD 36000 annually").state.journey.field, "cosigner");
  send("Yes");
  assert.equal(send("USD 80000 yearly").state.journey.field, "balance");
});
test("similar profiles ask only E1 fields and preserve answers for later eligibility", () => {
  const send = session();
  send("View profiles similar to mine");
  send("Monash University");
  send("Computer science");
  const r = send("Australia");
  assert.equal(r.card.type, "similar-profiles");
  assert.equal(r.profile.balance, undefined);
  assert.equal(send("Check my eligibility").state.journey.field, "citizenship");
});
