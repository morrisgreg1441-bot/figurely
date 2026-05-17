// ROI (return on investment) — pure calculation core.
// Imported unchanged by both the browser runtime and the Node tests, so the
// number users see is exactly the number that was verified.
//
// compute(values) -> { [outputId]: number | string | { warn: string } }
//   warn = a caveat shown instead of a misleading figure.

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const ok = (n) => Number.isFinite(n) && n >= 0;

export function compute({ initialInvestment, amountReturned, holdingPeriodMonths }) {
  if (!ok(initialInvestment) || !ok(amountReturned) || !ok(holdingPeriodMonths)) return {};

  const out = { netProfit: round2(amountReturned - initialInvestment) };

  out.roi =
    initialInvestment > 0
      ? round2(((amountReturned - initialInvestment) / initialInvestment) * 100)
      : { warn: "Enter an investment above £0 to calculate ROI." };

  if (initialInvestment > 0 && amountReturned > 0 && holdingPeriodMonths > 0) {
    const annualised =
      (Math.pow(amountReturned / initialInvestment, 12 / holdingPeriodMonths) - 1) * 100;
    out.annualisedRoi = round2(annualised);
  } else {
    out.annualisedRoi = {
      warn: "Enter a positive investment, return and holding period to annualise.",
    };
  }

  return out;
}
