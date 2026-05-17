// Break-even point — pure calculation core.
// Imported unchanged by both the browser runtime and the Node tests, so the
// number users see is exactly the number that was verified.
//
// compute(values) -> { [outputId]: number | string | { warn: string } }
//   warn = a caveat shown instead of a misleading figure.

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const ok = (n) => Number.isFinite(n) && n >= 0;

export function compute({ fixedCosts, pricePerUnit, variableCostPerUnit }) {
  if (!ok(fixedCosts) || !ok(pricePerUnit) || !ok(variableCostPerUnit)) return {};

  const contribution = pricePerUnit - variableCostPerUnit;

  const out = { contributionMargin: round2(contribution) };

  out.contributionMarginRatio =
    pricePerUnit > 0
      ? round2((contribution / pricePerUnit) * 100)
      : { warn: "Set a selling price above £0 to show a margin %." };

  if (contribution > 0) {
    const units = Math.ceil(fixedCosts / contribution);
    out.breakEvenUnits = units;
    out.breakEvenRevenue = round2(units * pricePerUnit);
  } else {
    const warn = {
      warn: "No break-even: each sale doesn't cover its own variable cost. Fix price or variable cost — selling more can't help.",
    };
    out.breakEvenUnits = warn;
    out.breakEvenRevenue = warn;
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
  if (!out || out.breakEvenUnits === undefined) return "";
  if (out.breakEvenUnits && out.breakEvenUnits.warn)
    return "Each sale doesn't cover its own variable cost, so there's no break-even at any volume — raise the price or cut the variable cost.";
  return `You break even at ${out.breakEvenUnits} units (${money(out.breakEvenRevenue)}). Every unit after that adds ${money(out.contributionMargin)} profit.`;
}
