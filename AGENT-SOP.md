# AGENT-SOP — How to extend Toolforge autonomously

This is the standing procedure for a future agent session asked to grow or
maintain the site. It is the passive-compounding engine: the operator approves
ideas in batches; agents do the work; the quality gate is the safety rail.

## Inviolable rules

1. **Never weaken the quality gate** (`scripts/quality-gate.mjs`) or lower its
   thresholds to make a build pass. It exists to prevent thin/duplicate pages,
   which cause deindexing and AdSense rejection. If a page fails, fix the page
   or keep it `status:"draft"` — never the gate.
2. **Nothing thin ships.** A tool/page is only `status:"live"` (or present in
   `src/content/`) when its content is genuinely substantial and complete.
3. **TDD for every calculator.** Test first, watch it fail, then implement. The
   pure `compute()` is the contract; the same function runs in the browser and
   the tests.
4. **Stay in-niche and non-YMYL.** UK small-business *operations* maths with
   stable formulas. Do NOT add personal-tax / investment / medical / legal
   ("YMYL") tools at entry — that is a deliberate Phase-2-only decision in the
   plan, gated on the domain having earned authority.
5. **No invented statistics, no hype, honest about limits.** Match the voice in
   `src/about.md` and existing tool intros. en-GB throughout.

## Add a new calculator

1. Append a full object to `src/_data/tools.js` following the existing schema
   exactly. Start it `status:"draft"`.
2. Write `test/tools/<id>.test.mjs` FIRST (node:test + node:assert/strict),
   covering the standard case, edge cases, warn conditions, and invalid input
   → `{}`. Run it; confirm it fails (module missing).
3. Write `src/static/js/tools/<id>.js` exporting pure `compute(values)` in the
   exact style of `break-even-calculator.js` (`round2`, `ok`, warn-objects,
   `{}` on invalid). Re-run tests until green and pristine.
4. Fill the object's prose fields (`intro`, `howItWorks`, `example`,
   `assumptions`, `faq`) to at least the depth of the break-even entry.
5. Add sensible `related` ids (live tools only) and an `affiliate` slot if
   genuinely relevant (link renders only if its env var/secret is set).
6. Flip `status:"live"`. Run `npm run ci`. Only the green, gate-passing result
   may be committed.

## Add a guide

Create `src/content/<slug>.md` with the frontmatter pattern used by existing
guides (`layout: layouts/page.njk`, `title`, `permalink: "/guides/<slug>/"`,
`date`, `seoDescription`). 700–950 words, a worked example, 3–5 `##` sections,
and ≥3 internal links to relevant calculators/guides. Run `npm run ci`.

## Refresh / maintenance pass (run on the weekly CI schedule or on request)

- Bump `date` and lightly revise any guide whose information has aged.
- Re-run `npm run ci`; the duplicate detector will flag any pages that have
  drifted too similar — differentiate them.
- Keep dependencies current via the Dependabot PRs (Eleventy is the only dep).
- If a calculator's formula is ever found wrong: write a failing test that
  reproduces it FIRST, then fix `compute()`. Never fix maths without a test.

## Operator touchpoints (keep these minimal)

Batch proposed new-tool/guide ideas into one short approval list. Surface a
decision only at the month-4–6 and month-9–12 gates (see `README.md`), or if a
Search Console alert indicates a real problem. Otherwise: do the autonomous
work, keep the gate green, don't ask.
