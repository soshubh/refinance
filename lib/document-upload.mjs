const MAX_SIZE = 10 * 1024 * 1024;
export function validateDocument(file) {
  if (!file || !file.size) return "Choose a non-empty file.";
  if (file.size > MAX_SIZE) return "Choose a file smaller than 10 MB.";
  if (
    !["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(
      file.type,
    )
  )
    return "Choose a PDF, JPG, PNG or WebP file.";
  return "";
}

export const DOCUMENT_REQUESTS = {
  loan_statement: {
    title: "Latest loan statement",
    purpose:
      "Confirm your current lender, outstanding balance, interest rate and remaining tenure.",
  },
  payoff_letter: {
    title: "Current payoff letter",
    purpose:
      "Confirm the amount needed to close your existing loan and the quote expiry date.",
  },
  income_proof: {
    title: "Income and employment evidence",
    purpose: "Prepare recent salary slips and your employment letter.",
  },
  education_proof: {
    title: "Education evidence",
    purpose: "Prepare your degree certificate, transcript or enrolment letter.",
  },
  work_authorisation: {
    title: "Residency or work-authorisation evidence",
    purpose:
      "Prepare the document relevant to your residency or work-authorisation status.",
  },
  cosigner_documents: {
    title: "Co-signer documents",
    purpose: "Prepare income evidence only with the co-signer’s consent.",
  },
  bank_statement: {
    title: "Bank statement",
    purpose:
      "Prepare income and repayment evidence with account identifiers redacted.",
  },
  tax_return: {
    title: "Tax or business income evidence",
    purpose:
      "Prepare the relevant income evidence with personal identifiers redacted.",
  },
  other: {
    title: "Supporting document",
    purpose: "Attach the supporting document requested in this conversation.",
  },
};
export const CHECKLIST_UPLOAD_TYPES = {
  statement: "loan_statement",
  payoff: "payoff_letter",
  education: "education_proof",
  income: "income_proof",
  visa: "work_authorisation",
  cosigner: "cosigner_documents",
};
