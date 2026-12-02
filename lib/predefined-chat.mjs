import { JOURNEY_OPTIONS, journeyReply } from "./refinance-journey.mjs";
import {
  parseIncomeCurrency,
  INCOME_CURRENCY_OPTIONS,
} from "./income-currency.mjs";
import {
  parseFinancialAmount,
  moneyCurrency,
  clarifyFinancialAmount,
} from "./financial-input.mjs";
import { parseLoanTenure } from "./loan-tenure.mjs";
import { nextIntakeQuestion, startsIntake } from "./refinance-intake.mjs";
import { isProfileRequest, buildCard } from "./chat-assistant.mjs";
export const STARTER_OPTIONS = JOURNEY_OPTIONS;
const choices = STARTER_OPTIONS;
const country = (value) =>
  ({
    india: "India",
    indian: "India",
    usa: "United States",
    us: "United States",
    "u.s.": "United States",
    "united states": "United States",
    "us citizen": "United States",
    uk: "United Kingdom",
    british: "United Kingdom",
    canada: "Canada",
    canadian: "Canada",
    australia: "Australia",
    australian: "Australia",
  })[value.toLowerCase()] || value;
const amount = (text) => parseFinancialAmount(text)?.value ?? null;
const currency = moneyCurrency;
export function predefinedReply(text, profile, state = {}, context = {}) {
  const journey = journeyReply(text, profile, state, context);
  if (journey) return journey;
  const value = text.trim();
  const reply = (
    reply,
    suggestions = [],
    card = null,
    next = state,
    nextProfile = profile,
  ) => ({ reply, suggestions, card, state: next, profile: nextProfile });
  if (/^(cancel|stop|back)$/i.test(value))
    return reply("What would you like to do next?", choices, null, {});
  if (/^how (?:does )?refinanc(?:e|ing) work(?:s)?[?!.]?$/i.test(value))
    return reply(
      "Refinancing replaces your existing education loan with a new loan. First, share your current loan and profile details. Then compare the interest rate, repayment term, monthly payment and fees. A lender reviews your eligibility and documents before approving an offer. Once approved, the new lender pays off the old loan and you repay the new lender. A lower monthly payment can mean a longer term, so compare the total repayment too.",
      ["Check eligibility", "Calculate my savings after refinance"],
      null,
      {},
    );
  if (/^profiles similar to me[?!.]?$/i.test(value))
    return reply("Which university did you attend?", [], null, {
      similar: { field: "university" },
    });
  if (state.similar) {
    const details = { ...state.similar, [state.similar.field]: value };
    if (value.length < 2) return reply("Please enter a little more detail.");
    if (details.field === "university")
      return reply(
        "Which country did you study in?",
        ["United States", "United Kingdom", "Australia", "Another country"],
        null,
        { similar: { ...details, field: "country" } },
      );
    if (details.field === "country") {
      if (/^another country$/i.test(value))
        return reply("Type the country you studied in.");
      details.country = country(value);
      return reply("Which course did you study?", [], null, {
        similar: { ...details, field: "course" },
      });
    }
    return reply(
      "Here are published borrower examples to explore. These are reference profiles; an exact match to your university, country and course is not guaranteed. Unpublished details are marked below.",
      [
        "Check eligibility",
        "Calculate my savings after refinance",
        "Book a call",
      ],
      { type: "similar-profiles", criteria: details },
      {},
    );
  }
  if (/\boffers?\b/i.test(value))
    return reply(
      "No lender offers are available yet. You can compare a hypothetical scenario or book a call.",
      ["Compare scenarios", "Book a call"],
      null,
      {},
    );
  if (isProfileRequest(value))
    return reply(
      "Here are your captured details.",
      [],
      buildCard("summary", profile, null),
    );
  if (/^(?:show|view|my|open|see).{0,15}documents?$/i.test(value))
    return reply("You can upload and manage your files in Documents.", [], {
      type: "documents",
      profile,
    });
  if (
    /compare|comparison|saving|show (?:my )?offers|view (?:my )?offers/i.test(
      value,
    ) &&
    !state.scenario
  ) {
    if (
      !profile.balance ||
      !profile.currency ||
      profile.rate == null ||
      !profile.months
    )
      return reply(
        "Let’s capture your current details first. " +
          nextIntakeQuestion(profile).reply,
        nextIntakeQuestion(profile).suggestions,
        null,
        { intake: true, goal: "savings" },
      );
    return reply(
      "What annual interest rate would you like to compare?",
      [],
      null,
      { scenario: { field: "rate" } },
    );
  }
  if (state.scenario) {
    const scenario = { ...state.scenario };
    const number =
      state.scenario?.field === "months" ||
      nextIntakeQuestion(profile)?.field === "months"
        ? parseLoanTenure(value)
        : amount(value);
    if (number == null || !Number.isFinite(number))
      return reply(
        scenario.field === "months"
          ? "How many months or years? For example, 12 months, 2 years, or 1 year 6 months."
          : "Please enter a number for this comparison.",
      );
    if (scenario.field === "rate") {
      if (number < 0 || number > 50)
        return reply("Enter an annual interest rate between 0% and 50%.");
      return reply(
        "What repayment term would you like to compare? Include months or years.",
        [],
        null,
        { scenario: { rate: number, field: "months" } },
      );
    }
    if (scenario.field === "months") {
      const months = parseLoanTenure(value);
      if (!Number.isInteger(months) || months < 1 || months > 600)
        return reply("Enter a term from 1 to 600 months.");
      return reply(
        `What fees should we include in ${profile.currency}? Enter 0 to exclude fees.`,
        [],
        null,
        { scenario: { rate: scenario.rate, months, field: "fee" } },
      );
    }
    if (number < 0 || number > 1e7)
      return reply("Enter a fee between 0 and 10,000,000.");
    const card = buildCard("savings", profile, {
      rate: scenario.rate,
      months: scenario.months,
      fee: number,
    });
    return reply(
      "Here is your hypothetical comparison using the terms you entered.",
      [],
      card,
      {},
    );
  }
  if (startsIntake(value)) {
    const question = nextIntakeQuestion(profile);
    return question
      ? reply(question.reply, question.suggestions, null, { intake: true })
      : reply(
          "Your details are captured. You can compare a scenario or book a call.",
          ["Compare scenarios", "Book a call"],
          null,
          {},
        );
  }
  if (state.intake) {
    const question = nextIntakeQuestion(profile);
    if (!question)
      return reply(
        "Your details are captured. You can compare a scenario or book a call.",
        ["Compare scenarios", "Book a call"],
        null,
        {},
      );
    const field = question.field;
    const next = { ...profile };
    if (/^(another country|another citizenship|other)$/i.test(value))
      return reply(
        field === "citizenship"
          ? "Which country are you a citizen of?"
          : "Choose a country below, or type the name of any other country.",
        ["United States", "India", "United Kingdom", "Another country"],
      );
    if (["residence", "citizenship"].includes(field)) {
      if (
        !/^[\p{L} .'-]{2,70}$/u.test(value) ||
        /^(yes|no|nothing|unknown)$/i.test(value)
      )
        return reply("Please enter a country name.");
      next[field] = country(value);
    } else if (field === "employment") {
      const status =
        /unemployed|not (?:working|employed)|^nothing$|^none$/i.test(value)
          ? "Unemployed"
          : /self|business|freelance/i.test(value)
            ? "Self-employed"
            : /stud/i.test(value)
              ? "Studying"
              : /full.?time/i.test(value)
                ? "Full-time"
                : /part.?time/i.test(value)
                  ? "Part-time"
                  : /employed|working|job/i.test(value)
                    ? "Employed"
                    : null;
      if (!status) return reply(question.reply, question.suggestions);
      next.employment = status;
    } else if (["income", "balance", "rate", "months"].includes(field)) {
      if (value === "Enter a different amount")
        return reply(
          "What amount did you mean? You can write 50000 INR, 5 lakh INR, or USD 50k.",
        );
      const parsed = ["income", "balance"].includes(field)
        ? parseFinancialAmount(value)
        : null;
      if (parsed?.needsClarification) {
        const clarification = clarifyFinancialAmount(parsed);
        return reply(clarification.reply, clarification.suggestions);
      }
      const number =
        state.scenario?.field === "months" ||
        nextIntakeQuestion(profile)?.field === "months"
          ? parseLoanTenure(value)
          : amount(value);
      if (number == null)
        return reply(
          field === "months"
            ? "Enter months, years, or both—for example 12 months, 6 years, or 6 years 6 months."
            : question.reply,
          question.suggestions,
        );
      if (field === "rate" && (number < 0 || number > 50))
        return reply("Enter an annual interest rate between 0% and 50%.");
      if (field === "months") {
        next.months = parseLoanTenure(value);
        if (
          !Number.isInteger(next.months) ||
          next.months < 1 ||
          next.months > 600
        )
          return reply("Enter a remaining term from 1 to 600 months.");
      } else if (field === "income") {
        if (number < 0 || number > 1e9)
          return reply(
            "Please confirm your monthly income as a positive amount, including its currency.",
          );
        next.income = /annual|year|per annum/i.test(value)
          ? Math.round(number / 12)
          : number;
        next.incomeCurrency = parseIncomeCurrency(value) || next.incomeCurrency;
      } else if (field === "balance") {
        if (number <= 0 || number > 1e9)
          return reply(
            "Could you confirm your outstanding balance? For example, 5 lakh INR means ₹5,00,000. You can also type the full amount without units.",
          );
        next.balance = number;
        next.currency = currency(value) || next.currency;
      } else next.rate = number;
    } else if (field === "currency") {
      next.currency = currency(value);
      if (!next.currency)
        return reply("Which currency is your loan in?", ["INR", "USD"]);
    } else if (field === "incomeCurrency") {
      next.incomeCurrency = parseIncomeCurrency(value);
      if (!next.incomeCurrency)
        return reply(
          "Which currency? Type its name or code, such as GBP, EUR, or Swiss francs.",
          INCOME_CURRENCY_OPTIONS,
        );
    } else {
      if (value.length < 2 || value.length > 160 || /^(yes|no)$/i.test(value))
        return reply(question.reply, question.suggestions);
      next[field] = value;
    }
    const following = nextIntakeQuestion(next);
    return following
      ? reply(
          following.reply,
          following.suggestions,
          null,
          { ...state, intake: true },
          next,
        )
      : state.goal === "savings"
        ? reply(
            "What annual interest rate would you like to compare?",
            [],
            null,
            { scenario: { field: "rate" } },
            next,
          )
        : reply(
            "Your details are captured. Eligibility still needs a lender review. Would you like to compare a scenario or book a call?",
            ["Compare scenarios", "Book a call"],
            null,
            {},
            next,
          );
  }
  return reply("Choose an option to continue.", choices, null, {});
}
