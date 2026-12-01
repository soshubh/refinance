// Verified against https://refinance.gradright.com/ on 2026-11-30.
export const STORIES_SOURCE = "https://refinance.gradright.com/";
export const TESTIMONIALS = [
  {
    name: "sarah dawu",
    summary:
      "Describes a smooth refinancing experience, a five-day process and lower monthly payments.",
  },
  {
    name: "Tejaswi Gadde",
    summary:
      "Highlights Maniteja’s responsive guidance and support throughout refinancing.",
  },
  {
    name: "Manovikas Mangalarapu",
    summary:
      "Praises Kumar’s clear explanations and responsive help through a straightforward refinancing process.",
  },
  {
    name: "Male Nithin",
    summary:
      "Credits Kumar’s support with refinancing an education loan at a lower interest rate.",
  },
  {
    name: "Garima Badhan",
    summary:
      "Appreciates Mayank’s timely communication and guidance on documentation and requirements.",
  },
  {
    name: "Anjali Naguboina",
    summary:
      "Reports lower interest and monthly payments, with guidance from Akhil and Pranav.",
  },
];
export const CASE_STUDIES = [
  {
    title: "Akshat: refinancing and a ₹20 lakh top-up",
    href: "https://gradright.com/refinance-%e2%82%b920-lakhs-top-up-how-akshat-funded-the-final-stretch-of-his-monash-degree/",
  },
  {
    title: "Kajal: refinancing after returning to India",
    href: "https://gradright.com/back-in-india-still-winning-how-kajal-refinanced-at-9-99-recovered-insurance-overcharges-and-cut-her-emi-by-%e2%82%b98400/",
  },
  {
    title: "Aditya: refinancing in two stages",
    href: "https://gradright.com/refinance-case-study-how-one-borrower-saved-%e2%82%b920-lakhs-by-refinancing-twice/",
  },
];
export function publishedStoriesReply(text) {
  if (
    typeof text !== "string" ||
    /\b(don't|do not|no|not)\s+(?:show\s+)?(?:testimonials?|reviews?|case studies|stories)\b/i.test(
      text,
    )
  )
    return null;
  const testimonials = /\btestimonials?\b|\bstudent reviews?\b/i.test(text);
  const cases = /\bcase[ -]?stud(?:y|ies)\b|\bsuccess stor(?:y|ies)\b/i.test(
    text,
  );
  if (!testimonials && !cases) return null;
  return {
    reply: testimonials
      ? "Here’s what students shared about their refinancing experience."
      : "Case studies aren’t available in this chat yet.",
    card: testimonials
      ? { type: "published-stories", testimonials: true, cases: false }
      : null,
    suggestions: [],
  };
}
