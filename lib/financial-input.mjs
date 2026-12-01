const names = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};
export function moneyCurrency(text) {
  const inr = /₹|\binr\b|\brs\.?\b|rupees?/i.test(text),
    usd = /\$|\busd\b|dollars?/i.test(text);
  return inr === usd ? null : inr ? "INR" : "USD";
}
export function parseFinancialAmount(input) {
  let text = String(input).replace(/,/g, "");
  const wordPattern = new RegExp(
    "\\b(?:" +
      Object.keys(names).join("|") +
      ")(?:[ -]+(?:and[ -]+)?(?:" +
      Object.keys(names).join("|") +
      "|hundred))*\\b",
    "gi",
  );
  text = text.replace(wordPattern, (phrase) => {
    let total = 0;
    for (const word of phrase.toLowerCase().split(/[ -]+/)) {
      if (word === "hundred") total = (total || 1) * 100;
      else if (word !== "and") total += names[word];
    }
    return String(total);
  });
  const matches = [
    ...text.matchAll(
      /(-?\d+(?:\.\d+)?)\s*(crores?\b|cr\b|lakhs?\b|lacs?\b|lac\b|l\b|thousands?\b|k\b|millions?\b|m\b)?/gi,
    ),
  ];
  if (matches.length !== 1) return null;
  const match = matches[0],
    unit = match[2]?.toLowerCase() || "",
    base = Number(match[1]);
  const multiplier = /crore|^cr/.test(unit)
    ? 1e7
    : /lakh|lac|^l$/.test(unit)
      ? 1e5
      : /thousand|^k$/.test(unit)
        ? 1e3
        : /million|^m$/.test(unit)
          ? 1e6
          : 1;
  return {
    value: base * multiplier,
    base,
    multiplier,
    currency: moneyCurrency(input),
    needsClarification: multiplier > 1 && base >= 1000,
  };
}
export function clarifyFinancialAmount(parsed) {
  const currency = parsed.currency || "INR";
  const format = (value) =>
    new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  return {
    reply: `I read that as ${format(parsed.value)} because of the unit. Did you mean ${format(parsed.base)}, or a different amount?`,
    suggestions: [`${currency} ${parsed.base}`, "Enter a different amount"],
  };
}
