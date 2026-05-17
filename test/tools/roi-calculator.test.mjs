import { test } from "node:test";
import assert from "node:assert/strict";
import { compute } from "../../src/static/js/tools/roi-calculator.js";

test("standard case: 12-month hold, ROI equals annualised ROI", () => {
  const r = compute({ initialInvestment: 1000, amountReturned: 1300, holdingPeriodMonths: 12 });
  assert.equal(r.netProfit, 300);
  assert.equal(r.roi, 30);
  assert.equal(r.annualisedRoi, 30);
});

test("multi-year annualisation: 24-month hold spreads the same ROI", () => {
  const r = compute({ initialInvestment: 1000, amountReturned: 1300, holdingPeriodMonths: 24 });
  assert.equal(r.netProfit, 300);
  assert.equal(r.roi, 30);
  assert.equal(r.annualisedRoi, 14.02); // (1.3 ^ (12/24) - 1) * 100 = 14.0175 -> 14.02
});

test("loss case: negative profit and negative ROI", () => {
  const r = compute({ initialInvestment: 1000, amountReturned: 800, holdingPeriodMonths: 12 });
  assert.equal(r.netProfit, -200);
  assert.equal(r.roi, -20);
});

test("investment of 0 => ROI warn and annualised warn", () => {
  const r = compute({ initialInvestment: 0, amountReturned: 800, holdingPeriodMonths: 12 });
  assert.ok(r.roi && r.roi.warn, "roi should warn on zero investment");
  assert.ok(r.annualisedRoi && r.annualisedRoi.warn, "annualised should warn on zero investment");
});

test("holding period of 0 => annualised warn but ROI still computed", () => {
  const r = compute({ initialInvestment: 1000, amountReturned: 1300, holdingPeriodMonths: 0 });
  assert.equal(r.netProfit, 300);
  assert.equal(r.roi, 30);
  assert.ok(r.annualisedRoi && r.annualisedRoi.warn, "annualised should warn on zero period");
});

test("incomplete/invalid input => empty result (UI shows placeholders)", () => {
  assert.deepEqual(compute({ initialInvestment: NaN, amountReturned: 1300, holdingPeriodMonths: 12 }), {});
  assert.deepEqual(compute({ initialInvestment: 1000, amountReturned: -1, holdingPeriodMonths: 12 }), {});
  assert.deepEqual(compute({ initialInvestment: 1000, amountReturned: 1300, holdingPeriodMonths: Infinity }), {});
});

test("rounding: net profit and ROI rounded to 2 dp", () => {
  const r = compute({ initialInvestment: 333, amountReturned: 999.99, holdingPeriodMonths: 12 });
  assert.equal(r.netProfit, 666.99); // 999.99 - 333
  assert.equal(r.roi, 200.3); // 666.99/333*100 = 200.2972... -> 200.3
});
