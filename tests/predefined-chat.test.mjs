import test from "node:test";
import assert from "node:assert/strict";
import { predefinedReply } from "../lib/predefined-chat.mjs";
import { EMPTY_PROFILE } from "../lib/chat-assistant.mjs";
test("intake handles another country and completes without external calls", () => {
  let state = {},
    profile = { ...EMPTY_PROFILE };
  const send = (text) => {
    const result = predefinedReply(text, profile, state);
    state = result.state;
    profile = result.profile;
    return result;
  };
  assert.match(send("Explore refinancing").reply, /country/);
  assert.match(send("Another country").reply, /type.*country/);
  assert.equal(profile.residence, null);
  send("India");
  assert.equal(profile.residence, "India");
  send("Unemployed");
  send("Indian");
  assert.equal(profile.citizenship, "India");
  assert.match(send("Cornell University").reply, /lender/);
  send("SBI");
  send("INR 20 lakh");
  send("12%");
  const complete = send("7 years");
  assert.equal(profile.months, 84);
  assert.equal(profile.balance, 2000000);
  assert.match(complete.reply, /captured/);
  send("Compare scenarios");
  send("8%");
  send("5 years");
  const comparison = send("0");
  assert.equal(comparison.card.type, "savings");
  assert.equal(comparison.card.scenario.months, 60);
});

test("new starter flows explain, collect nonfinancial profile details, and calculate savings", () => {
  const how = predefinedReply("How refinance works?", {});
  assert.ok(how.reply.includes("new lender"));
  assert.ok(how.card.actions.includes("Check my eligibility"));
  let result = predefinedReply("Profiles similar to me", {});
  for (const value of ["Monash University", "Australia", "Computer science"]) {
    result = predefinedReply(value, result.profile, result.state);
  }
  assert.equal(result.card.type, "similar-profiles");
  assert.equal(result.card.criteria.course, "Computer science");
  assert.equal(result.profile.balance, undefined);
  const profile = {
    residence: "India",
    citizenship: "India",
    employment: "Unemployed",
    university: "Monash",
    lender: "Bank",
    balance: 500000,
    currency: "INR",
    rate: 12,
    months: 72,
  };
  result = predefinedReply("Calculate my savings after refinance", profile);
  assert.equal(result.state.scenario.field, "rate");
  for (const value of ["8", "5 years", "0"])
    result = predefinedReply(value, result.profile, result.state);
  assert.equal(result.card.type, "savings");
});
