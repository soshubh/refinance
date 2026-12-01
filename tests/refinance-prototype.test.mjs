import test from "node:test";
import assert from "node:assert/strict";
import {
  payment,
  compare,
  documentChecklist,
  INITIAL_PROFILE,
  SAMPLE_LOAN,
} from "../lib/refinance-prototype.mjs";
test("zero-rate loans repay principal without interest", () => {
  assert.equal(payment(12000, 0, 12), 1000);
  const result = compare(
    [{ ...SAMPLE_LOAN, balance: "12000", rate: "0", months: "12" }],
    0,
    12,
  );
  assert.equal(result.saving, 0);
});
test("identical terms preserve total cost and fees reduce savings exactly", () => {
  const base = compare([SAMPLE_LOAN], 12, 84, 0);
  assert.ok(Math.abs(base.saving) < 0.001);
  const withFees = compare([SAMPLE_LOAN], 12, 84, 300);
  assert.ok(Math.abs(withFees.saving + 300) < 0.001);
});
test("lower rate gives savings; longer term can cost more despite lower payments", () => {
  assert.ok(compare([SAMPLE_LOAN], 8, 84, 300).saving > 0);
  const result = compare([SAMPLE_LOAN], 12, 180);
  assert.ok(result.nextMonthly < result.currentMonthly);
  assert.ok(result.saving < 0);
});
test("multiple loans and closure fees aggregate correctly", () => {
  const one = compare([SAMPLE_LOAN], 8, 84);
  const two = compare(
    [SAMPLE_LOAN, { ...SAMPLE_LOAN, payoffFee: "100" }],
    8,
    84,
  );
  assert.ok(Math.abs(two.nextMonthly - one.nextMonthly * 2) < 0.001);
  assert.ok(Math.abs(two.saving - (one.saving * 2 - 100)) < 0.001);
});
test("document checklist adapts to residency, employment and co-signer", () => {
  const employed = documentChecklist(INITIAL_PROFILE);
  assert.ok(employed.some((doc) => doc.id === "visa"));
  assert.ok(employed.some((doc) => doc.id === "income"));
  const student = documentChecklist({
    ...INITIAL_PROFILE,
    citizenship: "United States",
    employment: "Studying",
    cosigner: "Yes",
  });
  assert.ok(!student.some((doc) => ["visa", "income"].includes(doc.id)));
  assert.ok(student.some((doc) => doc.id === "cosigner"));
});
