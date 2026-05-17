// Business loan repayment — pure calculation core.
// Imported unchanged by both the browser runtime and the Node tests, so the
// number users see is exactly the number that was verified.
//
// compute(values) -> { [outputId]: number | string | { warn: string } }
// Standard amortisation (equal monthly instalments, fixed rate).

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const pos = (n) => Number.isFinite(n) && n > 0; // strictly > 0: 0 makes the result meaningless
const nonNeg = (n) => Number.isFinite(n) && n >= 0;

export function compute({ loanAmount, annualInterestRatePct, termMonths }) {
  if (!pos(loanAmount) || !nonNeg(annualInterestRatePct) || !pos(termMonths)) return {};

  const P = loanAmount;
  const n = termMonths;
  const r = annualInterestRatePct / 100 / 12;

  const monthly = r === 0 ? P / n : (P * r) / (1 - (1 + r) ** -n);

  const monthlyRepayment = round2(monthly);
  const totalRepaid = round2(monthlyRepayment * n);
  const totalInterest = round2(totalRepaid - P);

  return { monthlyRepayment, totalRepaid, totalInterest };
}
