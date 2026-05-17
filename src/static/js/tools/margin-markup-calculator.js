// Margin & markup — pure calculation core.
// Imported unchanged by both the browser runtime and the Node tests, so the
// number users see is exactly the number that was verified.
//
// compute(values) -> { [outputId]: number | string | { warn: string } }
//   warn = a caveat shown instead of a misleading figure.

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const ok = (n) => Number.isFinite(n) && n >= 0;

export function compute({ costPrice, salePrice }) {
  if (!ok(costPrice) || !ok(salePrice)) return {};

  const profit = salePrice - costPrice;

  const out = { profit: round2(profit) };

  out.grossMargin =
    salePrice > 0
      ? round2((profit / salePrice) * 100)
      : { warn: "Set a sale price above £0 to show a margin %." };

  out.markup =
    costPrice > 0
      ? round2((profit / costPrice) * 100)
      : { warn: "Set a cost above £0 to show a markup %." };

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
  if (!out || out.grossMargin === undefined) return "";
  if (out.grossMargin && out.grossMargin.warn) return "";
  const profit = out.profit;
  const keepLose = profit < 0 ? `lose ${money(-profit)}` : `keep ${money(profit)}`;
  return `At ${money(values.salePrice)} you ${keepLose} per sale — a ${out.grossMargin}% margin (${out.markup}% markup).`;
}
