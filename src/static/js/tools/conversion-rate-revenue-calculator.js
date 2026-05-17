// Conversion rate & revenue — pure calculation core.
// Imported unchanged by both the browser runtime and the Node tests, so the
// number users see is exactly the number that was verified.
//
// compute(values) -> { [outputId]: number | string | { warn: string } }
//   warn = a caveat shown instead of a misleading figure.

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const ok = (n) => Number.isFinite(n) && n >= 0;

export function compute({ visitors, conversions, avgOrderValue, targetConversionRate }) {
  if (!ok(visitors) || !ok(conversions) || !ok(avgOrderValue) || !ok(targetConversionRate)) return {};

  const out = {};

  out.conversionRate =
    visitors > 0
      ? round2((conversions / visitors) * 100)
      : { warn: "Enter the number of visitors to calculate a conversion rate." };

  const revenue = conversions * avgOrderValue;
  out.revenue = round2(revenue);

  out.revenuePerVisitor =
    visitors > 0
      ? round2(revenue / visitors)
      : { warn: "Enter visitors to calculate revenue per visitor." };

  if (targetConversionRate > 0 && visitors > 0) {
    const projected = visitors * (targetConversionRate / 100) * avgOrderValue;
    out.projectedRevenue = round2(projected);
    out.revenueUplift = round2(projected - revenue);
  } else {
    const warn = {
      warn: "Enter a target conversion rate above 0% to project the uplift.",
    };
    out.projectedRevenue = warn;
    out.revenueUplift = warn;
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

const num = (n) => Number(n).toLocaleString("en-GB", { maximumFractionDigits: 2 });

export function interpret(values, out) {
  if (!out || out.conversionRate === undefined) return "";
  if (out.conversionRate && out.conversionRate.warn) return "";

  const rpv = Number.isInteger(Number(out.revenuePerVisitor))
    ? Number(out.revenuePerVisitor).toFixed(2)
    : num(out.revenuePerVisitor);

  let s = `A ${num(out.conversionRate)}% conversion rate on ${num(values.visitors)} visitors earns ${money(out.revenue)} (£${rpv}/visitor).`;

  if (out.revenueUplift !== undefined && !(out.revenueUplift && out.revenueUplift.warn)) {
    s += ` Hitting ${num(values.targetConversionRate)}% would add ${money(out.revenueUplift)}.`;
  }

  return s;
}
