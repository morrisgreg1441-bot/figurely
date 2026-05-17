import { test } from "node:test";
import assert from "node:assert/strict";
import { compute, interpret } from "../../src/static/js/tools/cac-ltv-calculator.js";

test("standard case: cac, ltv, ratio, payback", () => {
  const r = compute({
    marketingSpend: 5000,
    newCustomersAcquired: 50,
    avgMonthlyRevenuePerCustomer: 40,
    grossMarginPct: 75,
    avgCustomerLifespanMonths: 18,
  });
  assert.equal(r.cac, 100); // 5000 / 50
  assert.equal(r.ltv, 540); // 40 * 0.75 * 18
  assert.equal(r.ltvCacRatio, 5.4); // 540 / 100
  assert.equal(r.cacPaybackMonths, 3.33); // 100 / (40 * 0.75) = 100/30 = 3.333 -> 3.33
});

test("zero customers => cac warn, ratio warn, payback warn; ltv still computed", () => {
  const r = compute({
    marketingSpend: 5000,
    newCustomersAcquired: 0,
    avgMonthlyRevenuePerCustomer: 40,
    grossMarginPct: 75,
    avgCustomerLifespanMonths: 18,
  });
  assert.ok(r.cac && r.cac.warn, "cac should warn");
  assert.equal(r.ltv, 540);
  assert.ok(r.ltvCacRatio && r.ltvCacRatio.warn, "ratio should warn");
  assert.ok(r.cacPaybackMonths && r.cacPaybackMonths.warn, "payback should warn");
});

test("zero gross margin => payback warn (no monthly gross profit)", () => {
  const r = compute({
    marketingSpend: 5000,
    newCustomersAcquired: 50,
    avgMonthlyRevenuePerCustomer: 40,
    grossMarginPct: 0,
    avgCustomerLifespanMonths: 18,
  });
  assert.equal(r.cac, 100);
  assert.equal(r.ltv, 0); // 40 * 0 * 18
  assert.ok(r.cacPaybackMonths && r.cacPaybackMonths.warn, "payback should warn");
});

test("incomplete/invalid input => empty result (UI shows placeholders)", () => {
  assert.deepEqual(
    compute({
      marketingSpend: NaN,
      newCustomersAcquired: 50,
      avgMonthlyRevenuePerCustomer: 40,
      grossMarginPct: 75,
      avgCustomerLifespanMonths: 18,
    }),
    {}
  );
  assert.deepEqual(
    compute({
      marketingSpend: 5000,
      newCustomersAcquired: -1,
      avgMonthlyRevenuePerCustomer: 40,
      grossMarginPct: 75,
      avgCustomerLifespanMonths: 18,
    }),
    {}
  );
});

test("interpret: normal case is a plain-English sentence with the figures, above the heuristic", () => {
  const v = {
    marketingSpend: 5000,
    newCustomersAcquired: 50,
    avgMonthlyRevenuePerCustomer: 40,
    grossMarginPct: 75,
    avgCustomerLifespanMonths: 18,
  };
  assert.equal(
    interpret(v, compute(v)),
    "Each customer costs £100 and is worth £540 — a 5.4:1 return, paying back in ~3.3 months. Above the ~3:1 rule of thumb."
  );
});

test("interpret: ratio below the heuristic is phrased as below, not a verdict", () => {
  const v = {
    marketingSpend: 1000,
    newCustomersAcquired: 7,
    avgMonthlyRevenuePerCustomer: 9.99,
    grossMarginPct: 66,
    avgCustomerLifespanMonths: 11,
  };
  assert.equal(
    interpret(v, compute(v)),
    "Each customer costs £142.86 and is worth £72.53 — a 0.51:1 return, paying back in ~21.7 months. Below the ~3:1 rule of thumb."
  );
});

test("interpret: zero customers (cac warn) yields an empty string (nothing shown)", () => {
  const v = {
    marketingSpend: 5000,
    newCustomersAcquired: 0,
    avgMonthlyRevenuePerCustomer: 40,
    grossMarginPct: 75,
    avgCustomerLifespanMonths: 18,
  };
  assert.equal(interpret(v, compute(v)), "");
});

test("interpret: invalid input yields an empty string (nothing shown)", () => {
  const v = {
    marketingSpend: NaN,
    newCustomersAcquired: 50,
    avgMonthlyRevenuePerCustomer: 40,
    grossMarginPct: 75,
    avgCustomerLifespanMonths: 18,
  };
  assert.equal(interpret(v, compute(v)), "");
});

test("rounding: cac, ltv, ratio and payback rounded to 2 dp", () => {
  const r = compute({
    marketingSpend: 1000,
    newCustomersAcquired: 7,
    avgMonthlyRevenuePerCustomer: 9.99,
    grossMarginPct: 66,
    avgCustomerLifespanMonths: 11,
  });
  assert.equal(r.cac, 142.86); // 1000/7 = 142.857 -> 142.86
  assert.equal(r.ltv, 72.53); // 9.99 * 0.66 * 11 = 72.5274 -> 72.53
  assert.equal(r.ltvCacRatio, 0.51); // 72.5274 / 142.857 = 0.5077 -> 0.51
  assert.equal(r.cacPaybackMonths, 21.67); // 142.857 / (9.99*0.66=6.5934) = 21.667 -> 21.67
});
