const words = {
  zero: 0,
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
export function parseLoanTenure(input) {
  let text = String(input).toLowerCase().trim();
  // Expand written numbers, including compounds such as twenty-four.
  text = text.replace(
    /\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)(?:[ -]+(?:and[ -]+)?(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred))*\b/g,
    (phrase) => {
      let value = 0;
      for (const word of phrase.split(/[ -]+/)) {
        if (word === "and") continue;
        if (word === "hundred") value = (value || 1) * 100;
        else value += words[word];
      }
      return String(value);
    },
  );
  if (/^\d+(?:\.\d+)?$/.test(text)) return valid(Number(text));
  const pattern = /(\d+(?:\.\d+)?)\s*(years?|yrs?|y|months?|mos?|m)\b/g;
  let total = 0,
    count = 0;
  const remainder = text
    .replace(pattern, (_match, number, unit) => {
      count++;
      total += Number(number) * (/^y/.test(unit) ? 12 : 1);
      return " ";
    })
    .replace(/\band\b|[,+]/g, "")
    .trim();
  return count && !remainder ? valid(total) : null;
}
function valid(months) {
  return Number.isInteger(months) && months >= 1 && months <= 600
    ? months
    : null;
}
