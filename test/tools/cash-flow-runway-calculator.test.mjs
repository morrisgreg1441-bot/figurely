import { test } from "node:test";
import assert from "node:assert/strict";
import { compute, interpret } from "../../src/static/js/tools/cash-flow-runway-calculator.js";

test("interpret: normal case is a plain-English sentence with the figures", () => {
  const v = { cashOnHand: 30000, monthlyExpenses: 12000, monthlyRevenue: 4000 };
  assert.equal(
    interpret(v, compute(v)),
    "At a £8,000/mo net burn, £30,000 lasts about 3.75 months (~16 weeks). Plan inside that."
  );
});

test("interpret: cash-flow positive says cash isn't the constraint", () => {
  const v = { cashOnHand: 30000, monthlyExpenses: 4000, monthlyRevenue: 12000 };
  assert.equal(
    interpret(v, compute(v)),
    "You're cash-flow positive at these figures — cash isn't the constraint."
  );
});

test("interpret: invalid input yields an empty string (nothing shown)", () => {
  assert.equal(
    interpret(
      { cashOnHand: NaN, monthlyExpenses: 12000, monthlyRevenue: 4000 },
      compute({ cashOnHand: NaN, monthlyExpenses: 12000, monthlyRevenue: 4000 })
    ),
    ""
  );
});

test("standard case: net burn, runway in months and weeks", () => {
  const r = compute({ cashOnHand: 30000, monthlyExpenses: 12000, monthlyRevenue: 4000 });
  assert.equal(r.monthlyNetBurn, 8000); // 12000 - 4000
  assert.equal(r.runwayMonths, 3.75); // 30000 / 8000
  assert.equal(r.runwayWeeks, 16.3); // 3.75 * 4.345 = 16.29375 -> 16.3
});

test("cash-flow positive (revenue > expenses) => no burn (warn)", () => {
  const r = compute({ cashOnHand: 30000, monthlyExpenses: 4000, monthlyRevenue: 12000 });
  assert.equal(r.monthlyNetBurn, -8000);
  assert.ok(r.runwayMonths && r.runwayMonths.warn, "months should warn");
  assert.ok(r.runwayWeeks && r.runwayWeeks.warn, "weeks should warn");
});

test("exactly break-even (expenses == revenue) => zero net burn (warn)", () => {
  const r = compute({ cashOnHand: 30000, monthlyExpenses: 9000, monthlyRevenue: 9000 });
  assert.equal(r.monthlyNetBurn, 0);
  assert.ok(r.runwayMonths.warn, "months should warn at zero burn");
  assert.ok(r.runwayWeeks.warn, "weeks should warn at zero burn");
});

test("incomplete/invalid input => empty result (UI shows placeholders)", () => {
  assert.deepEqual(compute({ cashOnHand: NaN, monthlyExpenses: 12000, monthlyRevenue: 4000 }), {});
  assert.deepEqual(compute({ cashOnHand: 30000, monthlyExpenses: -1, monthlyRevenue: 4000 }), {});
  assert.deepEqual(compute({ cashOnHand: 30000, monthlyExpenses: 12000, monthlyRevenue: Infinity }), {});
});

test("rounding: months to 2 dp, weeks to 1 dp", () => {
  const r = compute({ cashOnHand: 10000, monthlyExpenses: 3500, monthlyRevenue: 500 });
  assert.equal(r.monthlyNetBurn, 3000); // 3500 - 500
  assert.equal(r.runwayMonths, 3.33); // 10000/3000 = 3.3333 -> 3.33
  assert.equal(r.runwayWeeks, 14.5); // 3.3333 * 4.345 = 14.4833 -> 14.5
});
