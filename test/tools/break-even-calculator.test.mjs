import { test } from "node:test";
import assert from "node:assert/strict";
import { compute, interpret } from "../../src/static/js/tools/break-even-calculator.js";

test("interpret: normal case is a plain-English sentence with the figures", () => {
  const v = { fixedCosts: 5000, pricePerUnit: 25, variableCostPerUnit: 10 };
  assert.equal(
    interpret(v, compute(v)),
    "You break even at 334 units (£8,350). Every unit after that adds £15 profit."
  );
});

test("interpret: no break-even explains the fix", () => {
  const v = { fixedCosts: 5000, pricePerUnit: 10, variableCostPerUnit: 10 };
  assert.equal(
    interpret(v, compute(v)),
    "Each sale doesn't cover its own variable cost, so there's no break-even at any volume — raise the price or cut the variable cost."
  );
});

test("interpret: invalid input yields an empty string (nothing shown)", () => {
  assert.equal(interpret({ fixedCosts: NaN, pricePerUnit: 25, variableCostPerUnit: 10 }, compute({ fixedCosts: NaN, pricePerUnit: 25, variableCostPerUnit: 10 })), "");
});

test("standard case: contribution, ratio, units (rounded up), revenue", () => {
  const r = compute({ fixedCosts: 5000, pricePerUnit: 25, variableCostPerUnit: 10 });
  assert.equal(r.contributionMargin, 15);
  assert.equal(r.contributionMarginRatio, 60);
  assert.equal(r.breakEvenUnits, 334); // 5000/15 = 333.33 -> 334
  assert.equal(r.breakEvenRevenue, 8350); // 334 * 25
});

test("break-even units always round up (never leave a shortfall)", () => {
  const r = compute({ fixedCosts: 100, pricePerUnit: 10, variableCostPerUnit: 7 });
  assert.equal(r.contributionMargin, 3);
  assert.equal(r.contributionMarginRatio, 30);
  assert.equal(r.breakEvenUnits, 34); // 100/3 = 33.33 -> 34
  assert.equal(r.breakEvenRevenue, 340);
});

test("zero fixed costs => already break-even at zero units", () => {
  const r = compute({ fixedCosts: 0, pricePerUnit: 20, variableCostPerUnit: 8 });
  assert.equal(r.breakEvenUnits, 0);
  assert.equal(r.breakEvenRevenue, 0);
});

test("zero contribution => no break-even at any volume (warn)", () => {
  const r = compute({ fixedCosts: 5000, pricePerUnit: 10, variableCostPerUnit: 10 });
  assert.equal(r.contributionMargin, 0);
  assert.ok(r.breakEvenUnits && r.breakEvenUnits.warn, "units should warn");
  assert.ok(r.breakEvenRevenue && r.breakEvenRevenue.warn, "revenue should warn");
});

test("negative contribution => no break-even (warn), margin still reported", () => {
  const r = compute({ fixedCosts: 5000, pricePerUnit: 10, variableCostPerUnit: 12 });
  assert.equal(r.contributionMargin, -2);
  assert.equal(r.contributionMarginRatio, -20);
  assert.ok(r.breakEvenUnits.warn);
  assert.ok(r.breakEvenRevenue.warn);
});

test("zero price => ratio undefined (warn) and no break-even (warn)", () => {
  const r = compute({ fixedCosts: 5000, pricePerUnit: 0, variableCostPerUnit: 5 });
  assert.ok(r.contributionMarginRatio.warn, "ratio should warn on zero price");
  assert.ok(r.breakEvenUnits.warn);
});

test("incomplete/invalid input => empty result (UI shows placeholders)", () => {
  assert.deepEqual(compute({ fixedCosts: NaN, pricePerUnit: 25, variableCostPerUnit: 10 }), {});
  assert.deepEqual(compute({ fixedCosts: 5000, pricePerUnit: -1, variableCostPerUnit: 10 }), {});
});

test("rounding: contribution and ratio rounded to 2 dp", () => {
  const r = compute({ fixedCosts: 1000, pricePerUnit: 9.99, variableCostPerUnit: 3.33 });
  assert.equal(r.contributionMargin, 6.66);
  assert.equal(r.contributionMarginRatio, 66.67); // 6.66/9.99*100 = 66.6666 -> 66.67
});
