import { test } from "node:test";
import assert from "node:assert/strict";
import { compute, interpret } from "../../src/static/js/tools/margin-markup-calculator.js";

test("interpret: normal case is a plain-English sentence with the figures", () => {
  const v = { costPrice: 60, salePrice: 100 };
  assert.equal(
    interpret(v, compute(v)),
    "At £100 you keep £40 per sale — a 40% margin (66.67% markup)."
  );
});

test("interpret: a loss is phrased as a loss", () => {
  const v = { costPrice: 100, salePrice: 80 };
  assert.equal(
    interpret(v, compute(v)),
    "At £80 you lose £20 per sale — a -25% margin (-20% markup)."
  );
});

test("interpret: invalid input yields an empty string (nothing shown)", () => {
  assert.equal(interpret({ costPrice: NaN, salePrice: 100 }, compute({ costPrice: NaN, salePrice: 100 })), "");
});

test("standard case: profit, gross margin %, markup %", () => {
  const r = compute({ costPrice: 60, salePrice: 100 });
  assert.equal(r.profit, 40);
  assert.equal(r.grossMargin, 40); // 40/100*100
  assert.equal(r.markup, 66.67); // 40/60*100 = 66.666 -> 66.67
});

test("negative profit is valid and reported (cost above sale)", () => {
  const r = compute({ costPrice: 100, salePrice: 80 });
  assert.equal(r.profit, -20);
  assert.equal(r.grossMargin, -25); // -20/80*100
  assert.equal(r.markup, -20); // -20/100*100
});

test("zero sale price => gross margin undefined (warn), markup still reported", () => {
  const r = compute({ costPrice: 60, salePrice: 0 });
  assert.ok(r.grossMargin && r.grossMargin.warn, "gross margin should warn on £0 sale price");
  assert.equal(r.profit, -60);
  assert.equal(r.markup, -100); // -60/60*100
});

test("zero cost price => markup undefined (warn), gross margin still reported", () => {
  const r = compute({ costPrice: 0, salePrice: 50 });
  assert.ok(r.markup && r.markup.warn, "markup should warn on £0 cost price");
  assert.equal(r.profit, 50);
  assert.equal(r.grossMargin, 100); // 50/50*100
});

test("incomplete/invalid input => empty result (UI shows placeholders)", () => {
  assert.deepEqual(compute({ costPrice: NaN, salePrice: 100 }), {});
  assert.deepEqual(compute({ costPrice: 60, salePrice: -1 }), {});
  assert.deepEqual(compute({ costPrice: -5, salePrice: 100 }), {});
  assert.deepEqual(compute({ costPrice: 60, salePrice: Infinity }), {});
});

test("rounding: profit, margin and markup rounded to 2 dp", () => {
  const r = compute({ costPrice: 3.33, salePrice: 9.99 });
  assert.equal(r.profit, 6.66);
  assert.equal(r.grossMargin, 66.67); // 6.66/9.99*100 = 66.6666 -> 66.67
  assert.equal(r.markup, 200); // 6.66/3.33*100 = 200
});
