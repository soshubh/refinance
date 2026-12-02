import test from "node:test";
import assert from "node:assert/strict";
import { contactPhone } from "../lib/contact-input.mjs";
test("phone input combines selected calling code and national number, allowing spaces and punctuation", () => {
  assert.equal(contactPhone("+91", "98765 43210").phone, "+919876543210");
  assert.equal(contactPhone("+1", "(202) 555-0100").phone, "+12025550100");
  assert.equal(contactPhone("+44", "07700 900123").phone, "+447700900123");
  assert.equal(contactPhone("+33", "612345678").phone, "+33612345678");
});
test("phone input handles matching full pasted numbers and rejects invalid input", () => {
  assert.equal(contactPhone("+91", "+91 98765 43210").phone, "+919876543210");
  assert.ok(contactPhone("+91", "123").error);
  assert.ok(contactPhone("+1", "hello").error);
  assert.ok(contactPhone("+", "9876543210").error);
});
