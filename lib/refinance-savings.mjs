import { payment } from "./refinance-prototype.mjs";
export function calculateRefinanceSavings(loan, scenario) {
  const { balance, rate, months, currency } = loan;
  const { path, newRate, newMonths, exchangeRate } = scenario;
  if (
    ![balance, rate, months, newRate, newMonths].every(Number.isFinite) ||
    balance <= 0 ||
    balance > 1e9 ||
    rate < 0 ||
    rate > 50 ||
    newRate < 0 ||
    newRate > 50 ||
    !Number.isInteger(months) ||
    months < 1 ||
    months > 600 ||
    !Number.isInteger(newMonths) ||
    newMonths < 1 ||
    newMonths > 600 ||
    !["USD", "INR"].includes(currency)
  )
    return null;
  if (
    (currency === "USD" && path !== "USD") ||
    (currency === "INR" && !["INR", "CONVERT"].includes(path))
  )
    return null;
  const conversion = path === "CONVERT";
  if (conversion && (!Number.isFinite(exchangeRate) || exchangeRate <= 0))
    return null;
  const fx = conversion ? exchangeRate : 1;
  const principal = balance / fx;
  const currentMonthly = payment(balance, rate, months);
  const nextMonthly = payment(principal, newRate, newMonths) * fx;
  const currentTotal = currentMonthly * months;
  const newTotal = nextMonthly * newMonths;
  return {
    currentMonthly,
    nextMonthly,
    currentTotal,
    newTotal,
    currentInterest: currentTotal - balance,
    newInterest: newTotal - balance,
    saving: currentTotal - newTotal,
    monthlySaving: currentMonthly - nextMonthly,
    monthsSaved: months - newMonths,
    resultCurrency: currency,
    newLoanCurrency: conversion ? "USD" : currency,
  };
}
