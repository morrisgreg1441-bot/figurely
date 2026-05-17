// Freelancer day rate — pure calculation core.
// Imported unchanged by both the browser runtime and the Node tests, so the
// number users see is exactly the number that was verified.
//
// compute(values) -> { [outputId]: number | string | { warn: string } }
//   warn = a caveat shown instead of a misleading figure.
//
// NOTE: this is rate-setting maths, NOT tax advice. "targetAnnualIncome" is the
// pre-tax earnings the business must generate; tax/NI are deliberately ignored.

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const ok = (n) => Number.isFinite(n) && n >= 0;

export function compute({ targetAnnualIncome, annualBusinessCosts, billableDaysPerYear, hoursPerDay }) {
  if (
    !ok(targetAnnualIncome) ||
    !ok(annualBusinessCosts) ||
    !ok(billableDaysPerYear) ||
    !ok(hoursPerDay)
  )
    return {};

  const requiredAnnualBilling = targetAnnualIncome + annualBusinessCosts;
  const out = { requiredAnnualBilling: round2(requiredAnnualBilling) };

  if (billableDaysPerYear > 0) {
    out.dayRate = round2(requiredAnnualBilling / billableDaysPerYear);
  } else {
    out.dayRate = { warn: "Enter the number of days you can realistically bill in a year." };
  }

  if (out.dayRate && typeof out.dayRate === "object" && out.dayRate.warn) {
    out.hourlyRate = out.dayRate; // propagate the upstream caveat
  } else if (hoursPerDay > 0) {
    out.hourlyRate = round2(out.dayRate / hoursPerDay);
  } else {
    out.hourlyRate = { warn: "Enter the billable hours in a working day." };
  }

  return out;
}

// Plain-English reading of the result. Pure; "" means "show nothing".
const money = (n) =>
  "£" +
  Number(n).toLocaleString("en-GB", {
    minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2,
    maximumFractionDigits: 2,
  });

export function interpret(values, out) {
  if (!out || out.dayRate === undefined) return "";
  if (out.dayRate && out.dayRate.warn)
    return "Enter how many days you can realistically bill in a year to see the rate you need.";
  return `To clear ${money(out.requiredAnnualBilling)} of billing over ${values.billableDaysPerYear} days, charge about ${money(out.dayRate)}/day (${money(out.hourlyRate)}/hour).`;
}
