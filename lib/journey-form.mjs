import {
  normaliseJourneyCountry,
  parseJourneyAnswer,
} from "./refinance-journey.mjs";
import { parseFinancialAmount } from "./financial-input.mjs";
import {
  INCOME_CURRENCY_OPTIONS,
  parseIncomeCurrency,
} from "./income-currency.mjs";
const countries = ["United States", "India", "United Kingdom"];
const field = (name, label, type = "text", options = [], extra = {}) => ({
  name,
  label,
  type,
  options,
  ...extra,
});
const currency = (name, label = "Salary currency") =>
  field(name, label, "chips", INCOME_CURRENCY_OPTIONS, { custom: true });
export const GROUP_TITLES = {
  A: "Check your eligibility",
  B: "Your current education loan",
  E1: "Find graduates like you",
  C: "Your current lender",
  D: "Other loan repayments",
};
export function formDefaults(profile) {
  const values = Object.fromEntries(
    Object.entries(profile).map(([key, value]) => [
      key,
      value == null ? "" : String(value),
    ]),
  );
  return {
    ...values,
    income: profile.income == null ? "" : String(profile.income * 12),
    cosignerIncome:
      profile.cosignerIncome == null ? "" : String(profile.cosignerIncome * 12),
    liabilityIds: (profile.liabilities || []).map((_, index) => String(index)),
    ...Object.fromEntries(
      (profile.liabilities || []).flatMap((loan, index) =>
        Object.entries(loan).map(([key, value]) => [
          `liability_${index}_${key}`,
          String(value ?? ""),
        ]),
      ),
    ),
    months: profile.months ? `${profile.months} months` : "",
  };
}
export function journeyFormFields(section, values) {
  values = {
    ...values,
    residence: normaliseJourneyCountry(values.residence || ""),
    citizenship: normaliseJourneyCountry(values.citizenship || ""),
    incomeCurrency:
      parseIncomeCurrency(values.incomeCurrency || "") || values.incomeCurrency,
  };
  const country = (name) =>
    field(
      name,
      name === "residence"
        ? "Current country of residence"
        : "Country of your other loan",
      "chips",
      countries,
      { custom: true },
    );
  if (section === "A") {
    const fields = [
      country("residence"),
      field("citizenship", "Citizenship", "country-search"),
    ];
    if (
      values.residence === "United States" &&
      values.citizenship &&
      values.citizenship !== "United States"
    )
      fields.push(
        field(
          "visa",
          "US visa or residency status",
          "chips",
          ["STEM OPT", "H-1B", "Permanent resident"],
          { custom: true },
        ),
      );
    fields.push(
      field("employment", "Employment status", "chips", [
        "Full-time",
        "Offer in hand",
        "Part-time",
        "Looking for a job",
        "Studying",
        "Self-employed",
      ]),
    );
    const earning = ["Full-time", "Offer in hand", "Self-employed"].includes(
      values.employment,
    );
    if (earning)
      fields.push(
        field("income", "Current annual compensation", "amount", [], {
          placeholder: "For example, 50,000",
        }),
        currency("incomeCurrency"),
      );
    const annual = parseFinancialAmount(values.income || "")?.value ?? Infinity;
    const cosigner =
      ["Looking for a job", "Unemployed", "Part-time", "Studying"].includes(
        values.employment,
      ) ||
      (earning && values.incomeCurrency === "USD" && annual < 40000);
    if (cosigner) {
      fields.push(
        field(
          "cosigner",
          "Do you have a cosigner?",
          "chips",
          ["Yes", "No", "Not sure"],
          {
            help: "A cosigner may help if you are looking for work, working part-time, or earning below USD 40,000 annually.",
          },
        ),
      );
      if (values.cosigner === "Yes")
        fields.push(
          field("cosignerIncome", "Cosigner annual compensation", "amount"),
          currency("cosignerIncomeCurrency", "Cosigner salary currency"),
        );
    }
    return fields;
  }
  if (section === "B")
    return [
      field("balance", "Outstanding loan amount", "amount", [], {
        placeholder: "For example, 20 lakh or 2,000,000",
      }),
      field("currency", "Loan currency", "chips", ["INR", "USD"]),
      field("rate", "Current annual interest rate (%)", "amount", [], {
        placeholder: "For example, 12%",
      }),
      field("months", "Remaining tenure", "text", [], {
        placeholder: "For example, 6 years 6 months",
      }),
    ];
  if (section === "E1")
    return [
      field("university", "Graduation university", "university-search"),
      field("degree", "Course or area of study"),
      country("residence"),
    ];
  if (section === "C")
    return [
      field("lender", "Current education loan lender", "lender-search", [], {
        placeholder: "Enter your lender’s name",
      }),
    ];
  if (section === "D")
    return [
      field("hasOtherLoans", "Do you have other loan repayments?", "chips", [
        "Yes",
        "No",
      ]),
      ...(values.hasOtherLoans === "Yes"
        ? (values.liabilityIds || []).flatMap((id, index) => [
            field(
              `liability_${id}_type`,
              "Loan type",
              "chips",
              ["Personal loan", "Car loan", "Home loan", "Credit card loan"],
              { custom: true, liabilityId: id, liabilityIndex: index },
            ),
            field(`liability_${id}_emi`, "Monthly EMI", "amount", [], {
              liabilityId: id,
              liabilityIndex: index,
            }),
            {
              ...currency(`liability_${id}_currency`, "EMI currency"),
              liabilityId: id,
              liabilityIndex: index,
            },
            {
              ...country(`liability_${id}_country`),
              label: "Country of loan",
              liabilityId: id,
              liabilityIndex: index,
            },
          ])
        : []),
    ];
  return [];
}
export function validateJourneyForm(section, values, profile = {}) {
  let next = { ...profile };
  const errors = {};
  for (const item of journeyFormFields(section, values).filter(
    (item) => item.liabilityId == null,
  )) {
    const value = String(values[item.name] ?? "").trim();
    if (!value && item.optional) {
      next[item.name] = null;
      continue;
    }
    if (!value) {
      errors[item.name] = `Enter or select ${item.label.toLowerCase()}.`;
      continue;
    }
    if (/Period$/.test(item.name)) continue;
    let answer = value;
    if (["income", "cosignerIncome"].includes(item.name))
      answer = `${value} ${values[item.name + "Currency"] || ""} annually`;
    const parsed = parseJourneyAnswer(
      { field: item.name, reply: `Check your ${item.label.toLowerCase()}.` },
      answer,
      next,
    );
    if (parsed.error) errors[item.name] = parsed.error;
    else next = parsed.profile;
  }
  if (section === "A") {
    if (
      next.residence !== "United States" ||
      next.citizenship === "United States"
    )
      next.visa = null;
    const visible = new Set(
      journeyFormFields(section, values).map((item) => item.name),
    );
    for (const key of [
      "income",
      "incomeCurrency",
      "cosigner",
      "cosignerIncome",
      "cosignerIncomeCurrency",
    ])
      if (!visible.has(key)) next[key] = null;
  }
  if (section === "D") {
    next.liabilities = [];
    if (next.hasOtherLoans === "Yes") {
      const ids = values.liabilityIds || [];
      if (!ids.length)
        errors.liabilities = "Add at least one loan, or select No.";
      for (const id of ids) {
        const loan = {};
        for (const [key, canonical] of [
          ["type", "otherLoanType"],
          ["emi", "otherEmi"],
          ["currency", "otherEmiCurrency"],
          ["country", "otherLoanCountry"],
        ]) {
          const name = `liability_${id}_${key}`,
            value = String(values[name] || "").trim();
          if (!value) {
            errors[name] = "Complete this field.";
            continue;
          }
          const parsed = parseJourneyAnswer(
            { field: canonical, reply: "Check this value." },
            value,
            {},
          );
          if (parsed.error) errors[name] = parsed.error;
          else loan[key] = parsed.profile[canonical];
        }
        next.liabilities.push(loan);
      }
    }
    for (const key of [
      "otherEmi",
      "otherEmiCurrency",
      "otherLoanType",
      "otherLoanCountry",
    ])
      next[key] = null;
  }
  return { profile: next, errors, valid: Object.keys(errors).length === 0 };
}
