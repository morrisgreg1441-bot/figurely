import { test } from "node:test";
import assert from "node:assert/strict";
import { compute } from "../../src/static/js/tools/freelancer-day-rate-calculator.js";

test("standard case: required billing, day rate, hourly rate", () => {
  const r = compute({
    targetAnnualIncome: 45000,
    annualBusinessCosts: 6000,
    billableDaysPerYear: 220,
    hoursPerDay: 7.5,
  });
  assert.equal(r.requiredAnnualBilling, 51000); // 45000 + 6000
  assert.equal(r.dayRate, 231.82); // 51000 / 220 = 231.818... -> 231.82
  assert.equal(r.hourlyRate, 30.91); // 231.82 / 7.5 = 30.909... -> 30.91
});

test("zero billable days => day rate warns and hourly rate warns", () => {
  const r = compute({
    targetAnnualIncome: 45000,
    annualBusinessCosts: 6000,
    billableDaysPerYear: 0,
    hoursPerDay: 7.5,
  });
  assert.equal(r.requiredAnnualBilling, 51000);
  assert.ok(r.dayRate && r.dayRate.warn, "day rate should warn on zero days");
  assert.ok(r.hourlyRate && r.hourlyRate.warn, "hourly rate should propagate the warn");
  assert.equal(r.hourlyRate.warn, r.dayRate.warn);
});

test("zero hours per day => hourly rate warns, day rate still computed", () => {
  const r = compute({
    targetAnnualIncome: 45000,
    annualBusinessCosts: 6000,
    billableDaysPerYear: 220,
    hoursPerDay: 0,
  });
  assert.equal(r.requiredAnnualBilling, 51000);
  assert.equal(r.dayRate, 231.82);
  assert.ok(r.hourlyRate && r.hourlyRate.warn, "hourly rate should warn on zero hours");
});

test("incomplete/invalid input => empty result (UI shows placeholders)", () => {
  assert.deepEqual(
    compute({ targetAnnualIncome: NaN, annualBusinessCosts: 6000, billableDaysPerYear: 220, hoursPerDay: 7.5 }),
    {},
  );
  assert.deepEqual(
    compute({ targetAnnualIncome: 45000, annualBusinessCosts: -1, billableDaysPerYear: 220, hoursPerDay: 7.5 }),
    {},
  );
  assert.deepEqual(
    compute({ targetAnnualIncome: 45000, annualBusinessCosts: 6000, billableDaysPerYear: 220, hoursPerDay: Infinity }),
    {},
  );
});

test("rounding: day rate and hourly rate rounded to 2 dp", () => {
  const r = compute({
    targetAnnualIncome: 50000,
    annualBusinessCosts: 0,
    billableDaysPerYear: 209,
    hoursPerDay: 7,
  });
  assert.equal(r.requiredAnnualBilling, 50000);
  assert.equal(r.dayRate, 239.23); // 50000 / 209 = 239.2344... -> 239.23
  assert.equal(r.hourlyRate, 34.18); // 239.23 / 7 = 34.1757... -> 34.18
});
