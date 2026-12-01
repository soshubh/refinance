export const INCOME_CURRENCY_OPTIONS = [
  "USD",
  "INR",
  "GBP",
  "EUR",
  "CAD",
  "AUD",
  "SGD",
  "AED",
];
const supported = new Set(Intl.supportedValuesOf("currency"));
export function isIncomeCurrency(value) {
  return typeof value === "string" && supported.has(value);
}
const displayNames = new Intl.DisplayNames(["en"], { type: "currency" });
const names = new Map(
  [...supported].map((code) => [displayNames.of(code).toLowerCase(), code]),
);
export function parseIncomeCurrency(input) {
  const text = String(input).trim();
  const upper = text.toUpperCase();
  if (supported.has(upper)) return upper;
  if (names.has(text.toLowerCase())) return names.get(text.toLowerCase());
  const aliases = [
    ["CHF", /swiss francs?/i],
    ["CAD", /canadian dollars?|canada dollars?|c\$/i],
    ["AUD", /australian dollars?|a\$/i],
    ["SGD", /singapore dollars?|s\$/i],
    ["AED", /dirhams?|uae|emirati/i],
    ["GBP", /pounds?(?: sterling)?|sterling|£/i],
    ["EUR", /euros?|€/i],
    ["INR", /rupees?|₹|\brs\.?\b/i],
    ["USD", /us dollars?|american dollars?/i],
  ];
  const codes = INCOME_CURRENCY_OPTIONS.filter((code) =>
    new RegExp(`\\b${code}\\b`, "i").test(text),
  );
  if (codes.length === 1) return codes[0];
  if (codes.length > 1) return null;
  for (const [code, pattern] of aliases) if (pattern.test(text)) return code;
  const explicit = (text.match(/\b[A-Z]{3}\b/g) || []).filter((code) =>
    supported.has(code),
  );
  if (explicit.length === 1) return explicit[0];
  return /\$|\bdollars?\b/i.test(text) ? "USD" : null;
}
