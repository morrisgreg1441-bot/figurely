import { test } from "node:test";
import assert from "node:assert/strict";
import { compute, interpret } from "../../src/static/js/tools/business-loan-repayment-calculator.js";

test("interpret: standard case is a plain-English sentence with the figures", () => {
  const v = { loanAmount: 20000, annualInterestRatePct: 9, termMonths: 36 };
  assert.equal(
    interpret(v, compute(v)),
    "£20,000 over 36 months at 9% costs £635.99/month — £22,895.64 in total, of which £2,895.64 is interest."
  );
});

test("interpret: 0% interest says there's no interest cost", () => {
  const v = { loanAmount: 15000, annualInterestRatePct: 0, termMonths: 24 };
  assert.equal(
    interpret(v, compute(v)),
    "£15,000 over 24 months at 0% costs £625/month — £15,000 in total, with no interest cost (interest-free)."
  );
});

test("interpret: invalid input yields an empty string (nothing shown)", () => {
  const v = { loanAmount: 0, annualInterestRatePct: 9, termMonths: 36 };
  assert.equal(interpret(v, compute(v)), "");
});

test("interpret: empty output object yields an empty string", () => {
  assert.equal(interpret({ loanAmount: 20000, annualInterestRatePct: 9, termMonths: 36 }, {}), "");
});

test("standard interest-bearing loan: amortised monthly, total repaid, total interest", () => {
  // P 20000, rate 9% APR, term 36 months. r = 0.0075.
  // m = 20000 * 0.0075 / (1 - 1.0075^-36) = 635.99 (to 2dp)
  const r = compute({ loanAmount: 20000, annualInterestRatePct: 9, termMonths: 36 });
  assert.equal(r.monthlyRepayment, 635.99);
  assert.equal(r.totalRepaid, 22895.64); // 635.99 * 36
  assert.equal(r.totalInterest, 2895.64); // 22895.64 - 20000
});

test("zero-interest loan: principal split evenly, no interest", () => {
  const r = compute({ loanAmount: 12000, annualInterestRatePct: 0, termMonths: 12 });
  assert.equal(r.monthlyRepayment, 1000); // 12000 / 12
  assert.equal(r.totalRepaid, 12000); // 1000 * 12
  assert.equal(r.totalInterest, 0); // 12000 - 12000
});

test("rounding case: amortised values rounded to 2 dp", () => {
  // P 15000, rate 6.5% APR, term 24 months.
  // raw monthly = 668.19377... -> 668.19
  const r = compute({ loanAmount: 15000, annualInterestRatePct: 6.5, termMonths: 24 });
  assert.equal(r.monthlyRepayment, 668.19);
  assert.equal(r.totalRepaid, 16036.56); // 668.19 * 24
  assert.equal(r.totalInterest, 1036.56); // 16036.56 - 15000
});

test("zero loan amount => empty result (meaningless, not a warn)", () => {
  assert.deepEqual(compute({ loanAmount: 0, annualInterestRatePct: 9, termMonths: 36 }), {});
});

test("zero term => empty result (meaningless, not a warn)", () => {
  assert.deepEqual(compute({ loanAmount: 20000, annualInterestRatePct: 9, termMonths: 0 }), {});
});

test("NaN / invalid inputs => empty result (UI shows placeholders)", () => {
  assert.deepEqual(compute({ loanAmount: NaN, annualInterestRatePct: 9, termMonths: 36 }), {});
  assert.deepEqual(compute({ loanAmount: 20000, annualInterestRatePct: NaN, termMonths: 36 }), {});
  assert.deepEqual(compute({ loanAmount: 20000, annualInterestRatePct: 9, termMonths: NaN }), {});
  assert.deepEqual(compute({ loanAmount: -5000, annualInterestRatePct: 9, termMonths: 36 }), {});
  assert.deepEqual(compute({ loanAmount: 20000, annualInterestRatePct: -1, termMonths: 36 }), {});
});
