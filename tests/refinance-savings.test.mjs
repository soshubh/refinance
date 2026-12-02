import test from "node:test";
import assert from "node:assert/strict";
import { calculateRefinanceSavings } from "../lib/refinance-savings.mjs";
const loan = { balance: 50000, rate: 10, months: 96, currency: "USD" };
const scenario = { path: "USD", newRate: 5, newMonths: 84 };
test("savings matches the supplied 50k USD example", () => {
  const r = calculateRefinanceSavings(loan, scenario);
  assert.equal(Math.round(r.currentMonthly), 759);
  assert.equal(Math.round(r.nextMonthly), 707);
  assert.equal(Math.round(r.currentInterest), 22836);
  assert.equal(Math.round(r.newInterest), 9362);
  assert.equal(Math.round(r.saving), 13474);
  assert.equal(Math.round(r.monthlySaving), 52);
});
test("cross-currency results use a supplied exchange rate and a common comparison currency", () => {
  const usd = calculateRefinanceSavings(loan, scenario);
  const inr = calculateRefinanceSavings(
    { ...loan, balance: 5000000, currency: "INR" },
    { ...scenario, path: "CONVERT", exchangeRate: 100 },
  );
  assert.ok(Math.abs(inr.saving - usd.saving * 100) < 0.001);
  assert.equal(inr.resultCurrency, "INR");
  assert.equal(inr.newLoanCurrency, "USD");
  assert.equal(
    calculateRefinanceSavings(
      { ...loan, currency: "INR" },
      { ...scenario, path: "CONVERT" },
    ),
    null,
  );
});
test("invalid paths and inputs are rejected and higher cost is preserved as a negative saving", () => {
  assert.equal(
    calculateRefinanceSavings(loan, { ...scenario, path: "INR" }),
    null,
  );
  assert.equal(
    calculateRefinanceSavings({ ...loan, months: 0 }, scenario),
    null,
  );
  assert.equal(
    calculateRefinanceSavings({ ...loan, balance: NaN }, scenario),
    null,
  );
  assert.ok(
    calculateRefinanceSavings(loan, {
      ...scenario,
      newRate: 20,
      newMonths: 180,
    }).saving < 0,
  );
});
