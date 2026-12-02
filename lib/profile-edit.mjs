import { parseLoanTenure } from "./loan-tenure.mjs";
const limits = {
  balance: [1, 1e9],
  income: [0, 1e9],
  annualIncome: [0, 1e9],
  annualCosignerIncome: [0, 1e9],
  otherEmi: [0, 1e9],
  rate: [0, 50],
  months: [1, 600],
  credit: [300, 900],
};
export function validateProfileEdit(key, raw) {
  const value = String(raw).trim();
  if (!value) return { error: "Enter a value before saving." };
  if (limits[key]) {
    const number = key === "months" ? parseLoanTenure(value) : Number(value);
    const [min, max] = limits[key];
    if (
      number == null ||
      !Number.isFinite(number) ||
      number < min ||
      number > max ||
      (["months", "credit"].includes(key) && !Number.isInteger(number))
    )
      return {
        error: `Enter ${["months", "credit"].includes(key) ? "a whole number" : "a number"} between ${min} and ${max}.`,
      };
    return { value: number };
  }
  if (value.length > 160) return { error: "Use 160 characters or fewer." };
  return { value };
}
export const PROFILE_NUMBER_FIELDS = Object.keys(limits);
