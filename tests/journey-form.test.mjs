import test from "node:test";
import assert from "node:assert/strict";
import {
  formDefaults,
  journeyFormFields,
  validateJourneyForm,
} from "../lib/journey-form.mjs";
import { journeyReply } from "../lib/refinance-journey.mjs";
const values = (overrides) => ({ ...formDefaults({}), ...overrides });
test("eligibility renders as one grouped card and submits into grouped current loan", () => {
  const first = journeyReply("Check my eligibility", {}, {}, { grouped: true });
  assert.equal(first.card.type, "journey-form");
  assert.equal(first.card.section, "A");
  assert.equal(first.state.journey.field, null);
  const form = validateJourneyForm(
    "A",
    values({
      residence: "India",
      citizenship: "India",
      employment: "Full-time",
      income: "100000",
      incomeCurrency: "INR",
    }),
  );
  assert.equal(form.valid, true);
  const next = journeyReply("Continue", form.profile, first.state, {
    grouped: true,
  });
  assert.equal(next.card.section, "B");
});
test("salary threshold and visa conditions update fields within the same group", () => {
  const draft = values({
    residence: "United States",
    citizenship: "India",
    employment: "Offer in hand",
    income: "36000",
    incomeCurrency: "USD",
    incomePeriod: "Annually",
    cosigner: "Yes",
    cosignerIncome: "80000",
    cosignerIncomeCurrency: "USD",
    cosignerIncomePeriod: "Annually",
    visa: "H-1B",
  });
  const fields = journeyFormFields("A", draft).map((item) => item.name);
  assert.ok(fields.includes("visa"));
  assert.ok(fields.includes("cosignerIncome"));
  const result = validateJourneyForm("A", draft);
  assert.equal(result.valid, true);
  assert.equal(result.profile.income, 3000);
  assert.equal(result.profile.cosignerIncome, 80000 / 12);
  assert.ok(
    !journeyFormFields("A", { ...draft, income: "50000" }).some(
      (item) => item.name === "cosigner",
    ),
  );
});
test("conditional hidden fields are cleared, and nonfinancial profile fields accept typed universities", () => {
  const result = validateJourneyForm(
    "A",
    values({
      residence: "India",
      citizenship: "India",
      employment: "Looking for a job",
      cosigner: "No",
    }),
    {
      visa: "H-1B",
      income: 9000,
      incomeCurrency: "USD",
      cosignerIncome: 10000,
    },
  );
  assert.equal(result.valid, true);
  assert.equal(result.profile.visa, null);
  assert.equal(result.profile.income, null);
  assert.equal(result.profile.cosignerIncome, null);
  const similar = validateJourneyForm(
    "E1",
    values({
      university: "A university not in the suggestions",
      degree: "Computer science",
      residence: "Canada",
    }),
  );
  assert.equal(similar.valid, true);
  assert.equal(similar.profile.balance, undefined);
});
test("loan inputs validate together and preserve flexible amount and tenure parsing", () => {
  const result = validateJourneyForm(
    "B",
    values({
      balance: "20 lakh",
      currency: "INR",
      rate: "12%",
      months: "6 years 6 months",
    }),
  );
  assert.equal(result.valid, true);
  assert.equal(result.profile.months, 78);
  assert.equal(result.profile.balance, 2000000);
  const invalid = validateJourneyForm(
    "B",
    values({
      balance: "50000 lakh",
      currency: "INR",
      rate: "90",
      months: "months",
    }),
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.balance);
  assert.ok(invalid.errors.rate);
  assert.ok(invalid.errors.months);
});

test("eligibility keeps only relevant questions and annual compensation", () => {
  const draft = values({
    residence: "India",
    citizenship: "India",
    employment: "Part-time",
    cosigner: "No",
  });
  const fields = journeyFormFields("A", draft).map((item) => item.name);
  assert.ok(!fields.includes("university"));
  assert.ok(!fields.includes("income"));
  assert.ok(!fields.includes("incomePeriod"));
  assert.ok(fields.includes("cosigner"));
  const profile = validateJourneyForm("A", draft).profile;
  assert.equal(
    journeyReply(
      "Continue",
      profile,
      { journey: { goal: "eligibility", section: "A" } },
      { grouped: true },
    ).card.section,
    "B",
  );
  const defaults = formDefaults({ income: 3000, cosignerIncome: 6000 });
  assert.equal(defaults.income, "36000");
  assert.equal(defaults.cosignerIncome, "72000");
});
test("multiple liabilities retain separate currencies and can be removed without leaving data", () => {
  const draft = values({
    hasOtherLoans: "Yes",
    liabilityIds: ["one", "two"],
    liability_one_type: "Car loan",
    liability_one_emi: "500",
    liability_one_currency: "USD",
    liability_one_country: "United States",
    liability_two_type: "Credit card loan",
    liability_two_emi: "10000",
    liability_two_currency: "INR",
    liability_two_country: "India",
  });
  const result = validateJourneyForm("D", draft);
  assert.equal(result.valid, true);
  assert.equal(result.profile.liabilities.length, 2);
  assert.equal(result.profile.liabilities[1].currency, "INR");
  const review = journeyReply(
    "Continue",
    result.profile,
    { journey: { goal: "eligibility", section: "D" } },
    { grouped: true, loggedIn: true },
  );
  assert.equal(review.card.type, "review-status");
  const removed = validateJourneyForm(
    "D",
    { ...draft, liabilityIds: ["two"] },
    result.profile,
  );
  assert.equal(removed.profile.liabilities.length, 1);
  assert.equal(removed.profile.liabilities[0].type, "Credit card loan");
  const none = validateJourneyForm(
    "D",
    { ...draft, hasOtherLoans: "No" },
    result.profile,
  );
  assert.deepEqual(none.profile.liabilities, []);
  assert.equal(
    validateJourneyForm("D", { hasOtherLoans: "Yes", liabilityIds: [] }).valid,
    false,
  );
});

test("signup occurs at H after both A and B, and existing login skips H", () => {
  const p = {
    residence: "India",
    citizenship: "India",
    employment: "Full-time",
    income: 100000,
    incomeCurrency: "INR",
  };
  const loan = validateJourneyForm(
    "B",
    values({
      balance: "50000",
      currency: "USD",
      rate: "10",
      months: "8 years",
    }),
    p,
  ).profile;
  const gate = journeyReply(
    "Continue",
    loan,
    { journey: { goal: "eligibility", section: "B" } },
    { grouped: true },
  );
  assert.equal(gate.requiresLogin, true);
  assert.equal(gate.state.journey.section, "H");
  const resumed = journeyReply("Continue", loan, gate.state, {
    grouped: true,
    loggedIn: true,
  });
  assert.equal(resumed.card.type, "similar-profiles");
});
