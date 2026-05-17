import { test } from "node:test";
import assert from "node:assert/strict";
import { compute, interpret } from "../../src/static/js/tools/conversion-rate-revenue-calculator.js";

test("interpret: normal case is a plain-English sentence with the figures", () => {
  const v = { visitors: 10000, conversions: 200, avgOrderValue: 50, targetConversionRate: 3 };
  assert.equal(
    interpret(v, compute(v)),
    "A 2% conversion rate on 10,000 visitors earns £10,000 (£1.00/visitor). Hitting 3% would add £5,000."
  );
});

test("interpret: no target rate drops the uplift clause", () => {
  const v = { visitors: 10000, conversions: 200, avgOrderValue: 50, targetConversionRate: 0 };
  assert.equal(
    interpret(v, compute(v)),
    "A 2% conversion rate on 10,000 visitors earns £10,000 (£1.00/visitor)."
  );
});

test("interpret: invalid input yields an empty string (nothing shown)", () => {
  const v = { visitors: NaN, conversions: 200, avgOrderValue: 50, targetConversionRate: 3 };
  assert.equal(interpret(v, compute(v)), "");
});

test("standard case: rate, revenue, per-visitor, projection, uplift", () => {
  const r = compute({ visitors: 10000, conversions: 200, avgOrderValue: 50, targetConversionRate: 3 });
  assert.equal(r.conversionRate, 2); // 200/10000*100
  assert.equal(r.revenue, 10000); // 200 * 50
  assert.equal(r.revenuePerVisitor, 1); // 10000 / 10000
  assert.equal(r.projectedRevenue, 15000); // 10000 * 0.03 * 50
  assert.equal(r.revenueUplift, 5000); // 15000 - 10000
});

test("zero visitors => rate, per-visitor and projection warn (revenue still computed)", () => {
  const r = compute({ visitors: 0, conversions: 200, avgOrderValue: 50, targetConversionRate: 3 });
  assert.ok(r.conversionRate && r.conversionRate.warn, "conversionRate should warn");
  assert.ok(r.revenuePerVisitor && r.revenuePerVisitor.warn, "revenuePerVisitor should warn");
  assert.ok(r.projectedRevenue && r.projectedRevenue.warn, "projectedRevenue should warn");
  assert.ok(r.revenueUplift && r.revenueUplift.warn, "revenueUplift should warn");
  assert.equal(r.revenue, 10000); // 200 * 50 still computable
});

test("zero target conversion rate => projection + uplift warn, others computed", () => {
  const r = compute({ visitors: 10000, conversions: 200, avgOrderValue: 50, targetConversionRate: 0 });
  assert.equal(r.conversionRate, 2);
  assert.equal(r.revenue, 10000);
  assert.equal(r.revenuePerVisitor, 1);
  assert.ok(r.projectedRevenue && r.projectedRevenue.warn, "projectedRevenue should warn");
  assert.ok(r.revenueUplift && r.revenueUplift.warn, "revenueUplift should warn");
});

test("incomplete/invalid input => empty result (UI shows placeholders)", () => {
  assert.deepEqual(compute({ visitors: NaN, conversions: 200, avgOrderValue: 50, targetConversionRate: 3 }), {});
  assert.deepEqual(compute({ visitors: 10000, conversions: -1, avgOrderValue: 50, targetConversionRate: 3 }), {});
  assert.deepEqual(compute({ visitors: 10000, conversions: 200, avgOrderValue: Infinity, targetConversionRate: 3 }), {});
  assert.deepEqual(compute({ visitors: 10000, conversions: 200, avgOrderValue: 50, targetConversionRate: -2 }), {});
});

test("rounding: rate and currency outputs rounded to 2 dp", () => {
  const r = compute({ visitors: 7333, conversions: 211, avgOrderValue: 19.99, targetConversionRate: 3.5 });
  assert.equal(r.conversionRate, 2.88); // 211/7333*100 = 2.8774... -> 2.88
  assert.equal(r.revenue, 4217.89); // 211 * 19.99 = 4217.89
  assert.equal(r.revenuePerVisitor, 0.58); // 4217.89/7333 = 0.5752... -> 0.58
  assert.equal(r.projectedRevenue, 5130.53); // 7333 * 0.035 * 19.99 = 5130.532... -> 5130.53
  assert.equal(r.revenueUplift, 912.64); // 5130.53 - 4217.89 = 912.64
});
