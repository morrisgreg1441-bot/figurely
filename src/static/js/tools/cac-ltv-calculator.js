// CAC & LTV — pure calculation core.
// Imported unchanged by both the browser runtime and the Node tests, so the
// number users see is exactly the number that was verified.
//
// compute(values) -> { [outputId]: number | string | { warn: string } }
//   warn = a caveat shown instead of a misleading figure.
//
// Revenue per customer is treated as MONTHLY throughout.

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const ok = (n) => Number.isFinite(n) && n >= 0;

export function compute({
  marketingSpend,
  newCustomersAcquired,
  avgMonthlyRevenuePerCustomer,
  grossMarginPct,
  avgCustomerLifespanMonths,
}) {
  if (
    !ok(marketingSpend) ||
    !ok(newCustomersAcquired) ||
    !ok(avgMonthlyRevenuePerCustomer) ||
    !ok(grossMarginPct) ||
    !ok(avgCustomerLifespanMonths)
  )
    return {};

  const out = {};

  // CAC — what one new customer cost to win.
  const hasCac = newCustomersAcquired > 0;
  const cac = hasCac ? marketingSpend / newCustomersAcquired : null;
  out.cac = hasCac
    ? round2(cac)
    : { warn: "Enter the number of customers acquired to calculate CAC." };

  // LTV — gross-margin lifetime value over the customer's lifespan (months).
  const monthlyGrossProfit =
    avgMonthlyRevenuePerCustomer * (grossMarginPct / 100);
  const ltv = monthlyGrossProfit * avgCustomerLifespanMonths;
  out.ltv = round2(ltv);

  // LTV:CAC ratio — only meaningful with a positive CAC.
  out.ltvCacRatio =
    hasCac && cac > 0
      ? round2(ltv / cac)
      : { warn: "Need a positive CAC to compare LTV against." };

  // CAC payback — months of monthly gross profit to recover CAC.
  out.cacPaybackMonths =
    hasCac && monthlyGrossProfit > 0
      ? round2(cac / monthlyGrossProfit)
      : { warn: "Enter monthly revenue and margin so payback can be calculated." };

  return out;
}
