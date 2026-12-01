import test from "node:test";
import assert from "node:assert/strict";
import { validateDocument } from "../lib/document-upload.mjs";
import {
  buildCard,
  EMPTY_PROFILE,
  ASSISTANT_SCHEMA,
} from "../lib/chat-assistant.mjs";
test("loan statement upload accepts supported files and rejects empty, oversized and unsupported files", () => {
  assert.equal(validateDocument({ size: 500, type: "application/pdf" }), "");
  assert.equal(validateDocument({ size: 500, type: "image/png" }), "");
  assert.ok(validateDocument({ size: 0, type: "application/pdf" }));
  assert.ok(
    validateDocument({ size: 11 * 1024 * 1024, type: "application/pdf" }),
  );
  assert.ok(validateDocument({ size: 500, type: "text/html" }));
});
test("assistant can request the upload card without first forcing a profile form", () => {
  assert.ok(ASSISTANT_SCHEMA.properties.card.enum.includes("upload"));
  assert.deepEqual(buildCard("upload", EMPTY_PROFILE, null), {
    type: "upload",
    documentType: "loan_statement",
  });
});

test("all document categories reuse the same upload card", () => {
  for (const documentType of [
    "payoff_letter",
    "income_proof",
    "education_proof",
    "work_authorisation",
    "cosigner_documents",
    "bank_statement",
    "tax_return",
    "other",
  ]) {
    assert.ok(
      ASSISTANT_SCHEMA.properties.card.enum.includes(`upload_${documentType}`),
    );
    assert.deepEqual(buildCard(`upload_${documentType}`, EMPTY_PROFILE, null), {
      type: "upload",
      documentType,
    });
  }
});
