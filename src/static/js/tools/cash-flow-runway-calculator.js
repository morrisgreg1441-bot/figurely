// Cash-flow runway — pure calculation core.
// Imported unchanged by both the browser runtime and the Node tests, so the
// number users see is exactly the number that was verified.
//
// compute(values) -> { [outputId]: number | string | { warn: string } }
//   warn = a caveat shown instead of a misleading figure.

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const round1 = (n) => Math.round((n + Number.EPSILON) * 10) / 10;
const ok = (n) => Number.isFinite(n) && n >= 0;

export function compute({ cashOnHand, monthlyExpenses, monthlyRevenue }) {
  if (!ok(cashOnHand) || !ok(monthlyExpenses) || !ok(monthlyRevenue)) return {};

  const netBurn = monthlyExpenses - monthlyRevenue;

  const out = { monthlyNetBurn: round2(netBurn) };

  if (netBurn > 0) {
    const months = cashOnHand / netBurn;
    out.runwayMonths = round2(months);
    out.runwayWeeks = round1(months * 4.345);
  } else {
    const warn = {
      warn: "Cash-flow positive at these figures — there is no burn, so runway isn't limited by cash.",
    };
    out.runwayMonths = warn;
    out.runwayWeeks = warn;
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
  if (!out || out.runwayMonths === undefined) return "";
  if (out.runwayMonths && out.runwayMonths.warn)
    return "You're cash-flow positive at these figures — cash isn't the constraint.";
  const weeks = Math.round(out.runwayMonths * 4.345);
  return `At a ${money(out.monthlyNetBurn)}/mo net burn, ${money(values.cashOnHand)} lasts about ${out.runwayMonths} months (~${weeks} weeks). Plan inside that.`;
}
