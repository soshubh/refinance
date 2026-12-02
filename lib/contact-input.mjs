import { normaliseBookingPhone } from "./call-booking.mjs";
export const DIAL_CODES = [
  ["+91", "India (+91)"],
  ["+1", "US / Canada (+1)"],
  ["+44", "United Kingdom (+44)"],
  ["+61", "Australia (+61)"],
  ["+49", "Germany (+49)"],
  ["+65", "Singapore (+65)"],
  ["+971", "UAE (+971)"],
  ["+353", "Ireland (+353)"],
];
export function contactPhone(dialCode, number) {
  const code = dialCode.replace(/\s/g, "");
  if (!/^\+[1-9]\d{0,3}$/.test(code))
    return { error: "Enter a valid country code, such as +91." };
  let digits = number.replace(/[\s().-]/g, "");
  if (digits.startsWith(code)) digits = digits.slice(code.length);
  if (!/^\d+$/.test(digits))
    return { error: "Enter your mobile number using digits." };
  if (["+91", "+44"].includes(code) && digits.startsWith("0"))
    digits = digits.slice(1);
  if (["+1", "+91", "+44"].includes(code) && digits.length !== 10)
    return {
      error: "Enter a 10-digit mobile number without the country code.",
    };
  const phone = normaliseBookingPhone(code + digits);
  if (!phone || digits.length < 6)
    return { error: "Check your mobile number and country code." };
  return { phone };
}
