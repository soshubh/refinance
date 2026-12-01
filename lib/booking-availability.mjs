export const BOOKING_TIME_ZONE = "Asia/Kolkata";
export const BOOKING_HOURS = { start: 9 * 60, end: 18 * 60, interval: 30 };
const months = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];
export function bookingToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BOOKING_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"]
    .map((key) => parts.find((p) => p.type === key).value)
    .join("-");
}
function dateKey(year, month, day) {
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
    ? `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    : null;
}
export function parseBookingDate(text, now = new Date()) {
  const value = text
    .trim()
    .toLowerCase()
    .replace(/(\d)(st|nd|rd|th)\b/g, "$1");
  const today = bookingToday(now);
  const year = Number(today.slice(0, 4));
  if (/^(today|today's date|todays date)$/.test(value)) return today;
  if (value === "tomorrow")
    return new Date(new Date(today + "T00:00:00Z").getTime() + 86400000)
      .toISOString()
      .slice(0, 10);
  let match = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (match)
    return dateKey(Number(match[1]), Number(match[2]), Number(match[3]));
  match = value.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);
  if (match)
    return dateKey(Number(match[3]), Number(match[2]), Number(match[1]));
  match = value.match(/^(\d{1,2})\s+([a-z]+)(?:[ ,]+(\d{4}))?$/);
  if (match) {
    const month = months.findIndex(
      (m) => m === match[2] || m.slice(0, 3) === match[2],
    );
    return month < 0
      ? null
      : dateKey(Number(match[3] || year), month + 1, Number(match[1]));
  }
  match = value.match(/^([a-z]+)\s+(\d{1,2})(?:[ ,]+(\d{4}))?$/);
  if (match) {
    const month = months.findIndex(
      (m) => m === match[1] || m.slice(0, 3) === match[1],
    );
    return month < 0
      ? null
      : dateKey(Number(match[3] || year), month + 1, Number(match[2]));
  }
  return null;
}
export function formatBookingDate(key) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: BOOKING_TIME_ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(key + "T12:00:00+05:30"));
}
export function parseBookingTime(text) {
  const match = text
    .trim()
    .match(/^(\d{1,2})(?::([0-5]\d))?\s*(am|pm)?\s*(?:ist)?$/i);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] || 0);
  const period = match[3]?.toLowerCase();
  if (period) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (period === "pm" ? 12 : 0);
  } else if (hour > 23) return null;
  return hour * 60 + minute;
}
export function formatBookingTime(minutes) {
  return `${Math.floor(minutes / 60) % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${minutes >= 720 ? "PM" : "AM"}`;
}
export function availableBookingTimes(key, now = new Date()) {
  const result = [];
  for (
    let time = BOOKING_HOURS.start;
    time < BOOKING_HOURS.end;
    time += BOOKING_HOURS.interval
  ) {
    const instant = new Date(
      `${key}T${String(Math.floor(time / 60)).padStart(2, "0")}:${String(time % 60).padStart(2, "0")}:00+05:30`,
    );
    if (instant > now) result.push(formatBookingTime(time));
  }
  return result;
}
export function bookingDatePrompt() {
  return {
    reply:
      "What date would you prefer for your call? You can say today, tomorrow, or a date like 12 December. Times are in IST.",
    suggestions: ["Today", "Tomorrow"],
  };
}
