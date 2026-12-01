export const STAGES = [
  "Profile",
  "Loan details",
  "Review",
  "Savings",
  "Matches",
  "Documents",
  "Application",
];
export const INITIAL_PROFILE = {
  goal: "Lower monthly payments",
  citizenship: "India",
  residence: "United States",
  visa: "STEM OPT",
  visaExpiry: "",
  university: "",
  degree: "Master’s",
  graduation: "Graduated",
  employment: "Full-time",
  employer: "",
  income: "",
  incomeCurrency: "USD",
  credit: "",
  cosigner: "Not sure",
  repayment: "On time",
};
export const SAMPLE_LOAN = {
  id: "sample",
  lender: "Example education lender",
  country: "United States",
  currency: "USD",
  balance: "38000",
  rate: "12",
  months: "84",
  interestType: "Fixed",
  accruedInterest: "0",
  payoffFee: "0",
};
export function payment(principal, rate, months) {
  const r = rate / 1200;
  return r === 0
    ? principal / months
    : (principal * r) / (1 - (1 + r) ** -months);
}
export function compare(loans, rate, months, fee = 0) {
  const balance = loans.reduce(
    (sum, loan) =>
      sum + Number(loan.balance) + Number(loan.accruedInterest || 0),
    0,
  );
  const currentMonthly = loans.reduce(
    (sum, loan) =>
      sum +
      payment(Number(loan.balance), Number(loan.rate), Number(loan.months)),
    0,
  );
  const currentTotal = loans.reduce(
    (sum, loan) =>
      sum +
      payment(Number(loan.balance), Number(loan.rate), Number(loan.months)) *
        Number(loan.months) +
      Number(loan.accruedInterest || 0),
    0,
  );
  const fees =
    fee + loans.reduce((sum, loan) => sum + Number(loan.payoffFee || 0), 0);
  const nextMonthly = payment(balance, rate, months),
    newTotal = nextMonthly * months + fees,
    monthlySaving = currentMonthly - nextMonthly;
  return {
    currentMonthly,
    nextMonthly,
    currentTotal,
    newTotal,
    saving: currentTotal - newTotal,
    fees,
    breakEven: monthlySaving > 0 ? Math.ceil(fees / monthlySaving) : null,
  };
}
export function documentChecklist(profile) {
  return [
    {
      id: "statement",
      name: "Latest loan statement",
      reason: "Confirm the balance, interest rate and lender.",
    },
    {
      id: "payoff",
      name: "Current payoff letter",
      reason: "Confirm the closure amount, fees and quote expiry.",
    },
    {
      id: "education",
      name: "Degree or enrolment evidence",
      reason: "Confirm your university and graduation status.",
    },
    ...(["Unemployed", "Studying"].includes(profile.employment)
      ? []
      : [
          {
            id: "income",
            name:
              profile.employment === "Self-employed"
                ? "Tax returns and business income"
                : "Salary slips and employment letter",
            reason: "Support your stated income and employment.",
          },
        ]),
    ...(profile.residence === "United States" &&
    profile.citizenship !== "United States"
      ? [
          {
            id: "visa",
            name: "Residency / work authorisation",
            reason:
              "Confirm your applicable residency or work-authorisation category.",
          },
        ]
      : []),
    ...(profile.cosigner === "Yes"
      ? [
          {
            id: "cosigner",
            name: "Co-signer consent and income evidence",
            reason: "Collect separately with the co-signer’s consent.",
          },
        ]
      : []),
  ];
}
export const APPLICATION_STEPS = [
  {
    title: "Application prepared",
    detail: "Review your profile, pathway and document checklist.",
  },
  {
    title: "Submitted for review",
    detail: "Your application would be sent to the selected lender.",
  },
  {
    title: "Verification in progress",
    detail: "The lender reviews documents and may request more information.",
  },
  {
    title: "Offer ready for review",
    detail: "Review the final rate, repayment schedule, fees and conditions.",
  },
  {
    title: "Payoff in progress",
    detail: "The new lender arranges settlement with your existing lender.",
  },
  {
    title: "Refinancing complete",
    detail:
      "Old-loan payoff confirmed. Your new repayment schedule would start.",
  },
];
