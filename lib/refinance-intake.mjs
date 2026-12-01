import { INCOME_CURRENCY_OPTIONS } from "./income-currency.mjs";
// The order is shared by starter questions and the assistant's guided intake.
export function nextIntakeQuestion(profile) {
  if (!profile.residence)
    return {
      field: "residence",
      reply: "Which country do you currently live in?",
      suggestions: ["United States", "India", "United Kingdom", "Another country"],
    };
  if (!profile.employment)
    return {
      field: "employment",
      reply: "What is your current employment status?",
      suggestions: ["Employed", "Self-employed", "Studying", "Unemployed"],
    };
  if (!profile.citizenship)
    return {
      field: "citizenship",
      reply: "What is your citizenship?",
      suggestions: ["Indian", "US citizen", "Another citizenship"],
    };
  if (profile.residence !== profile.citizenship && !profile.visa)
    return {
      field: "visa",
      reply: "What visa or residency status do you currently hold?",
      suggestions: ["STEM OPT", "H-1B", "Permanent resident"],
    };
  if (
    !["Unemployed", "Studying"].includes(profile.employment) &&
    profile.income == null
  )
    return {
      field: "income",
      reply: "What is your monthly salary or income, and in which currency?",
      suggestions: [],
    };
  if (profile.income != null && !profile.incomeCurrency)
    return {
      field: "incomeCurrency",
      reply: "Which currency is your monthly income paid in?",
      suggestions: [...INCOME_CURRENCY_OPTIONS, "Other currency"],
    };
  if (
    ["Employed", "Full-time", "Part-time", "Self-employed"].includes(
      profile.employment,
    ) &&
    !profile.employer
  )
    return {
      field: "employer",
      reply: "Which company do you work for, or what is your business name?",
      suggestions: [],
    };
  if (!profile.university)
    return {
      field: "university",
      reply: "Which university did you attend?",
      suggestions: [],
    };
  if (!profile.lender)
    return {
      field: "lender",
      reply: "Who is your current education loan lender?",
      suggestions: [],
    };
  if (profile.balance && !profile.currency)
    return {
      field: "currency",
      reply: "Which currency is your loan balance in?",
      suggestions: ["INR", "USD"],
    };
  if (!profile.balance)
    return {
      field: "balance",
      reply: "What is your current outstanding loan balance and currency?",
      suggestions: [],
    };
  if (profile.rate == null)
    return {
      field: "rate",
      reply: "What is your current annual interest rate?",
      suggestions: [],
    };
  if (!profile.months)
    return {
      field: "months",
      reply: "How much time remains on your current loan?",
      suggestions: [],
    };
  return null;
}
export function startsIntake(text) {
  return /^(explore refinanc(?:e|ing)(?: options)?|check (?:my )?eligibility)[.!?]?$/i.test(
    text.trim(),
  );
}
export function needsSignupForResult(card) {
  return ["savings", "pathways"].includes(card?.type);
}
