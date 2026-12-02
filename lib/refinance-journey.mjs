import {
  parseFinancialAmount,
  moneyCurrency,
  clarifyFinancialAmount,
} from "./financial-input.mjs";
import {
  parseIncomeCurrency,
  INCOME_CURRENCY_OPTIONS,
} from "./income-currency.mjs";
import { parseLoanTenure } from "./loan-tenure.mjs";
export const JOURNEY_OPTIONS = [
  "How refinancing works?",
  "Check my eligibility",
  "Calculate my savings",
  "Grads like you, who saved",
  "Book a call",
];
const actions = ["Check my eligibility", "Calculate my savings", "Book a call"];
const question = (field, reply, suggestions = []) => ({
  field,
  reply,
  suggestions,
});
const countries = [
  "United States",
  "India",
  "United Kingdom",
  "Another country",
];
export function normaliseJourneyCountry(text) {
  return (
    {
      "united states": "United States",
      "united kingdom": "United Kingdom",
      us: "United States",
      usa: "United States",
      "us citizen": "United States",
      uk: "United Kingdom",
      india: "India",
      indian: "India",
      canada: "Canada",
      australia: "Australia",
    }[text.toLowerCase()] || text
  );
}
export function journeyQuestion(profile, section) {
  if (section === "B") {
    if (!profile.balance)
      return question(
        "balance",
        "What is your outstanding education loan amount and currency? For example, 20 lakh INR or USD 40,000.",
      );
    if (!profile.currency)
      return question("currency", "Which currency is your education loan in?", [
        "INR",
        "USD",
      ]);
    if (profile.rate == null)
      return question("rate", "What is your current annual interest rate?");
    if (!profile.months)
      return question(
        "months",
        "How much tenure is left? You can enter months, years, or both.",
      );
  }
  if (section === "A") {
    if (!profile.residence)
      return question(
        "residence",
        "Which country do you currently live in?",
        countries,
      );
    if (!profile.citizenship)
      return question("citizenship", "What is your citizenship?", [
        "Indian",
        "US citizen",
        "Another citizenship",
      ]);
    if (
      profile.residence === "United States" &&
      profile.citizenship !== "United States" &&
      !profile.visa
    )
      return question(
        "visa",
        "What is your current US visa or residency status?",
        ["STEM OPT", "H-1B", "Permanent resident", "Other visa"],
      );
    if (!profile.employment)
      return question("employment", "What is your employment status?", [
        "Full-time",
        "Offer in hand",
        "Part-time",
        "Looking for a job",
        "Studying",
        "Self-employed",
      ]);
    if (
      ["Full-time", "Offer in hand", "Self-employed"].includes(
        profile.employment,
      )
    ) {
      if (profile.income == null)
        return question(
          "income",
          "What is your salary and currency? Include monthly or annual, for example USD 50,000 annually.",
        );
      if (!profile.incomeCurrency)
        return question(
          "incomeCurrency",
          "Which currency is your salary paid in?",
          INCOME_CURRENCY_OPTIONS,
        );
    }
    const needsCosigner =
      ["Looking for a job", "Unemployed", "Part-time", "Studying"].includes(
        profile.employment,
      ) ||
      (profile.incomeCurrency === "USD" && profile.income * 12 < 40000);
    if (needsCosigner && !profile.cosigner)
      return question(
        "cosigner",
        "Do you have a cosigner? A cosigner may help when you are looking for work, working part-time, or earning below USD 40,000 a year.",
        ["Yes", "No", "Not sure"],
      );
    if (needsCosigner && profile.cosigner === "Yes") {
      if (profile.cosignerIncome == null)
        return question(
          "cosignerIncome",
          "What is your cosigner’s salary and currency? Include monthly or annual.",
        );
      if (!profile.cosignerIncomeCurrency)
        return question(
          "cosignerIncomeCurrency",
          "Which currency is your cosigner’s salary in?",
          INCOME_CURRENCY_OPTIONS,
        );
    }
  }
  if (section === "E1") {
    if (!profile.university)
      return question("university", "Which university did you attend?");
    if (!profile.degree)
      return question("degree", "What was your course or area of study?");
    if (!profile.residence)
      return question(
        "residence",
        "Which country do you currently live in?",
        countries,
      );
  }
  if (section === "C" && !profile.lender)
    return question("lender", "Who is your current education loan lender?");
  if (section === "D") {
    if (!profile.hasOtherLoans)
      return question(
        "hasOtherLoans",
        "Do you have any other loan repayments?",
        ["Yes", "No"],
      );
    if (profile.hasOtherLoans === "Yes") {
      if (profile.liabilities?.length) return null;
      if (profile.otherEmi == null)
        return question(
          "otherEmi",
          "What is your total monthly EMI for other loans? Include the currency.",
        );
      if (!profile.otherEmiCurrency)
        return question(
          "otherEmiCurrency",
          "Which currency are those repayments in?",
          INCOME_CURRENCY_OPTIONS,
        );
      if (!profile.otherLoanType)
        return question(
          "otherLoanType",
          "What type of other loan do you have?",
          ["Personal loan", "Home loan", "Car loan", "Other loan"],
        );
      if (!profile.otherLoanCountry)
        return question(
          "otherLoanCountry",
          "Which country is that loan in?",
          countries,
        );
    }
  }
  return null;
}
export function parseJourneyAnswer(q, value, profile) {
  const next = { ...profile },
    field = q.field;
  if (/^another (country|citizenship)$|^other (visa|currency)$/i.test(value))
    return { error: "Please type the full name or status." };
  if (
    ["balance", "income", "cosignerIncome", "otherEmi", "rate"].includes(field)
  ) {
    const parsed = parseFinancialAmount(value);
    if (parsed?.needsClarification)
      return {
        error: clarifyFinancialAmount(parsed).reply,
        suggestions: clarifyFinancialAmount(parsed).suggestions,
      };
    if (
      !parsed ||
      !Number.isFinite(parsed.value) ||
      parsed.value < 0 ||
      (field === "balance" && parsed.value === 0) ||
      parsed.value > 1e9 ||
      (field === "rate" && parsed.value > 50)
    )
      return { error: q.reply };
    next[field] =
      field === "income" || field === "cosignerIncome"
        ? /annual|year|annum/i.test(value)
          ? parsed.value / 12
          : parsed.value
        : parsed.value;
    if (field === "balance")
      next.currency = moneyCurrency(value) || next.currency;
    if (["income", "cosignerIncome", "otherEmi"].includes(field))
      next[field + "Currency"] =
        parseIncomeCurrency(value) || next[field + "Currency"];
  } else if (field === "months") {
    const months = parseLoanTenure(value);
    if (!months || months < 1 || months > 600)
      return {
        error:
          "Enter a term between 1 and 600 months, using months, years, or both.",
      };
    next.months = months;
  } else if (/Currency$/.test(field) || field === "currency") {
    const code =
      field === "currency" ? moneyCurrency(value) : parseIncomeCurrency(value);
    if (!code) return { error: q.reply, suggestions: q.suggestions };
    next[field] = code;
  } else {
    if (value.length < 2 || value.length > 160) return { error: q.reply };
    if (
      ["cosigner", "hasOtherLoans"].includes(field) &&
      !/^(yes|no|not sure)$/i.test(value)
    )
      return { error: q.reply, suggestions: q.suggestions };
    next[field] = ["residence", "citizenship", "otherLoanCountry"].includes(
      field,
    )
      ? normaliseJourneyCountry(value)
      : field === "employment"
        ? /full.?time|^employed$/i.test(value)
          ? "Full-time"
          : /part.?time/i.test(value)
            ? "Part-time"
            : /offer/i.test(value)
              ? "Offer in hand"
              : /unemployed|looking|no job/i.test(value)
                ? "Looking for a job"
                : /stud/i.test(value)
                  ? "Studying"
                  : /self|business/i.test(value)
                    ? "Self-employed"
                    : null
        : ["cosigner", "hasOtherLoans"].includes(field)
          ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
          : value;
    if (!next[field]) return { error: q.reply, suggestions: q.suggestions };
  }
  return { profile: next };
}
export function journeyReply(text, profile, state = {}, context = {}) {
  const value = text.trim();
  const result = (
    reply,
    suggestions = [],
    card = null,
    journey = state.journey,
    nextProfile = profile,
    extra = {},
  ) => ({
    reply,
    suggestions,
    card,
    state: journey ? { journey } : {},
    profile: nextProfile,
    ...extra,
  });
  if (/^how refinanc(?:e|ing) works?\??$/i.test(value))
    return result(
      "Refinancing replaces your current education loan with a new one. Share your details, compare rates, tenure, monthly payments and total costs, then submit documents for a lender review. If approved, the new lender pays off your old loan and you repay the new lender. Explore these published borrower experiences, then choose your next step.",
      [],
      {
        type: "published-stories",
        testimonials: true,
        cases: true,
        actions: [
          "Check my eligibility",
          "Calculate my savings",
          "View profiles similar to mine",
        ],
      },
      null,
    );
  if (/^grads like you, who saved$/i.test(value))
    return result(
      "See how other graduates approached refinancing. These are published experiences; your result depends on your own profile and lender review.",
      [],
      {
        type: "published-stories",
        testimonials: true,
        cases: true,
        actions: ["View profiles similar to mine", ...actions],
      },
      null,
    );
  let journey = state.journey;
  if (
    /^(check my eligibility|calculate my savings|view profiles similar to mine)$/i.test(
      value,
    )
  ) {
    const goal = /^calculate/i.test(value)
      ? "savings"
      : /^view/i.test(value)
        ? "similar"
        : "eligibility";
    journey = {
      goal,
      section: goal === "savings" ? "B" : goal === "similar" ? "E1" : "A",
      field: null,
    };
    if (context.grouped)
      return result(
        goal === "eligibility"
          ? "Share your eligibility details below. Related fields will appear as you make selections."
          : "Complete these details together to continue.",
        [],
        { type: "journey-form", section: journey.section, goal, profile },
        journey,
        profile,
      );
  } else if (!journey) return null;
  else if (/^(cancel|stop|back)$/i.test(value))
    return result(
      "What would you like to do next?",
      JOURNEY_OPTIONS,
      null,
      null,
    );
  else if (journey.field) {
    const q = journeyQuestion(profile, journey.section);
    if (q) {
      const parsed = parseJourneyAnswer(q, value, profile);
      if (parsed.error)
        return result(parsed.error, parsed.suggestions || q.suggestions);
      profile = parsed.profile;
    }
    journey = { ...journey, field: null };
  }
  for (let step = 0; step < 12; step++) {
    const q = journeyQuestion(profile, journey.section);
    if (q && context.grouped)
      return result(
        journey.section === "A"
          ? "Share your eligibility details below. Related fields will appear as you make selections."
          : "Complete these details together to continue.",
        [],
        {
          type: "journey-form",
          section: journey.section,
          goal: journey.goal,
          profile,
        },
        { ...journey, field: null },
        profile,
      );
    if (q)
      return result(
        q.reply,
        q.suggestions,
        null,
        { ...journey, field: q.field },
        profile,
      );
    if (journey.section === "E1")
      return result(
        "Here are published reference profiles. Exact matches and all financial details are not available for every story.",
        actions,
        {
          type: "similar-profiles",
          criteria: {
            university: profile.university,
            country: profile.residence,
            course: profile.degree,
          },
        },
        null,
        profile,
      );
    if (journey.section === "B") {
      if (journey.goal === "savings")
        return result(
          "Explore how a different rate or tenure changes your repayment. When you’re ready, continue to eligibility.",
          [],
          { type: "calculator", profile },
          { ...journey, section: "calculator" },
          profile,
        );
      journey = { ...journey, section: "H" };
      continue;
    }
    if (journey.section === "calculator") {
      if (!/^continue|eligibility/i.test(value))
        return result(
          "Use the calculator above or continue to eligibility.",
          ["Continue to eligibility"],
          null,
          journey,
          profile,
        );
      journey = { ...journey, section: "A" };
      continue;
    }
    if (journey.section === "A") {
      journey = { ...journey, section: journey.goal === "savings" ? "H" : "B" };
      continue;
    }
    if (journey.section === "H") {
      if (!context.loggedIn)
        return result(
          "Log in to continue your refinance journey.",
          [],
          null,
          journey,
          profile,
          { requiresLogin: true },
        );
      journey = { ...journey, section: "E2" };
      continue;
    }
    if (journey.section === "E2")
      return result(
        "Your details are captured. These published profiles are reference examples. Eligibility and rates still require a lender review.",
        ["Continue with lender details"],
        {
          type: "similar-profiles",
          criteria: {
            university: profile.university || "",
            country: profile.residence || "",
            course: profile.degree || "",
          },
        },
        { ...journey, section: "C" },
        profile,
      );
    if (journey.section === "C") {
      journey = { ...journey, section: "D" };
      continue;
    }
    if (journey.section === "D")
      return result(
        "Your profile is ready for a lender review. No personalized lender offers have been issued yet. You can prepare your documents or speak with an advisor.",
        ["Prepare my documents", "Book a call"],
        { type: "review-status", profile },
        { ...journey, section: "F" },
        profile,
      );
    if (journey.section === "F")
      return result(
        "Upload the documents on your checklist to continue your lender review.",
        ["Open documents", "Book a call"],
        { type: "documents", profile },
        null,
        profile,
      );
  }
  return null;
}
