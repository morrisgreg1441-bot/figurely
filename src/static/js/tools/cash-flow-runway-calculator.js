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
