import { publishedStoriesReply } from "./published-stories.mjs";
export function testActionReply(text) {
  const value = text.toLowerCase();
  const published = publishedStoriesReply(text);
  if (published)
    return {
      ...published,
      card: published.card ? "published-stories" : undefined,
      storyCard: published.card,
    };
  if (/community/.test(value))
    return {
      reply:
        "An advisor can help you find the relevant GradRight community. Would you like to speak with one?",
      component: "advisors",
    };
  if (
    /tell me about (undergraduate|education loans|online certifications|insurance)/.test(
      value,
    )
  )
    return {
      reply:
        "This chat focuses on refinancing. For help with this service, speak with an advisor who can direct you to the appropriate team.",
      component: "advisors",
    };

  if (/i[’']ve attached|i have attached/.test(value))
    return {
      reply:
        "Your document is attached and awaiting review. You can add the remaining documents from the checklist.",
    };
  if (/payoff letter/.test(value)) {
    if (/attach|i have/.test(value))
      return {
        reply: "Attach your current payoff letter here.",
        card: "upload",
        documentType: "payoff_letter",
      };
    return {
      reply:
        "Ask your lender’s loan-servicing team for a dated payoff letter. Request the total closure amount, any fees, the valid-through date, and payment instructions. You can use your lender’s portal or contact their support team. Attach it here when you receive it.",
    };
  }
  if (/faster payoff/.test(value))
    return {
      reply:
        "Here’s the shorter-term scenario: 7.5% over 60 months with a $300 fee. Compare the monthly payment with the total savings.",
      card: "savings",
      scenario: { rate: 7.5, months: 60, fee: 300 },
    };
  if (/balanced term/.test(value))
    return {
      reply: "Here’s the balanced scenario: 8% over 84 months with a $300 fee.",
      card: "savings",
      scenario: { rate: 8, months: 84, fee: 300 },
    };
  if (/existing loan currency/.test(value))
    return {
      reply:
        "We already have your balance, current rate, and remaining term. To compare refinancing in the same currency, share a proposed new rate, term, and any fees. If you don’t have a quote yet, you can compare illustrative scenarios.",
      component: "comparison",
    };
  if (/cross-border|currency switch/.test(value))
    return {
      reply:
        "A currency switch needs a check of lender requirements, residency, work authorisation, income currency, conversion fees, and exchange-rate risk. Your STEM OPT status alone doesn’t establish eligibility. Which currency would you like to refinance into?",
    };
  if (/different rate|repayment term|another scenario/.test(value))
    return {
      reply:
        "Choose a scenario below to compare its payment and total repayment.",
      component: "comparison",
    };
  if (/pathway|next steps/.test(value))
    return {
      reply: "Here are the refinancing directions you can explore.",
      card: "pathways",
    };
  if (/lender requirements/.test(value))
    return {
      reply:
        "Check the lender’s accepted residency and visa categories, income requirements, credit criteria, minimum loan balance, and document requirements. These sample terms don’t confirm eligibility. An advisor can help review the actual lender criteria.",
      card: "documents",
    };
  if (/outstanding.*application/.test(value))
    return {
      reply:
        "The sample application is awaiting a current payoff letter. The statement is already attached; other documents can be added below.",
      card: "documents",
    };
  if (/documents.*prepare|which documents|what documents/.test(value))
    return {
      reply:
        "Your statement is already attached. Here are the remaining documents to prepare.",
      card: "documents",
    };
  if (/attached/.test(value))
    return {
      reply:
        "Your document is attached. Review the loan details before continuing.",
      component: "review",
    };
  if (/details.*correct|details confirmed/.test(value))
    return {
      reply: "Details confirmed. Let’s compare the repayment scenarios.",
      component: "comparison",
    };
  if (/lower.*payment|save.*interest|repay sooner|not sure/.test(value))
    return {
      reply:
        "Compare these scenarios to see how the monthly payment and total repayment change.",
      component: "comparison",
    };
  return null;
}
