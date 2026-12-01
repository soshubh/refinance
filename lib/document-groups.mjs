const item = (id, name, pattern, legacy) => ({ id, name, pattern, legacy });
export const DOCUMENT_GROUPS = [
  {
    id: "kyc",
    name: "KYC documents",
    items: [
      item("pan", "PAN card", /pan.?card/i),
      item("aadhaar", "Aadhaar card", /aadhaar/i),
      item("visa-copy", "Visa copy", /visa/i, "visa"),
      item("work-permit", "Work permit copy", /work.?permit|authori/i),
      item("credit-report", "Abroad credit report", /credit.?report/i),
    ],
  },
  {
    id: "academic",
    name: "Academic documents",
    items: [
      item("tenth", "10th transcript", /10th/i),
      item("twelfth", "12th transcript", /12th/i),
      item(
        "graduation",
        "Graduation transcript / degree certificate",
        /degree|graduation|education/i,
        "education",
      ),
      item("masters", "Master’s transcript", /master.*transcript/i),
      item("admission", "Master’s admission letter", /admission|enrol/i),
    ],
  },
  {
    id: "loan",
    name: "Current loan documents",
    items: [
      item("repayment", "Loan repayment schedule", /repayment.*schedule/i),
      item("statement", "Latest loan account statement", /loan.?statement/i),
      item("sanction", "Sanction letter", /sanction/i),
      item("payoff", "Current payoff letter", /payoff/i),
    ],
  },
  {
    id: "coapplicant",
    name: "Co-applicant documents",
    items: [
      item("copan", "Co-applicant PAN card", /co.*pan/i),
      item("coaadhaar", "Co-applicant Aadhaar card", /co.*aadhaar/i),
    ],
  },
  {
    id: "address",
    name: "Address proof",
    items: [
      item(
        "rental",
        "Rental agreement of current country of residence",
        /rental|address/i,
      ),
    ],
  },
  {
    id: "financial",
    name: "Financial documents",
    items: [
      item(
        "employment",
        "Job offer / employment letter",
        /employment|job.?offer/i,
      ),
      item("payslips", "Last 3 payslips", /salary|payslip/i, "income"),
      item(
        "bank-abroad",
        "Last 6 months bank statements abroad",
        /bank.*abroad/i,
      ),
      item("bank-india", "Last 6 months bank statements India", /bank.*india/i),
    ],
  },
];
export function documentGroups(profile = {}) {
  return DOCUMENT_GROUPS.filter(
    (group) => group.id !== "coapplicant" || profile.cosigner === "Yes",
  );
}
export function findDocument(documents, item) {
  return documents.find(
    (document) =>
      document.type === item.id ||
      (item.legacy && document.type === item.legacy) ||
      (!document.type &&
        item.pattern.test(document.name) &&
        (item.id.startsWith("co") ||
          !/co.?applicant|co.?signer/i.test(document.name))),
  );
}
