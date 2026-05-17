# Toolforge — Operator Dashboard

A genuinely passive, agent-built website of free UK small-business calculators.
Agents built it and agents extend it; your job is a one-time setup and then near-zero.

---

## ⚠️ Honest expectations (read once, don't let anyone soften this)

This is a **compounding asset, not a quick win**. You explicitly chose to flex the
timeline for genuine passivity, so:

- **~£0 for the first ~2–4 months.** Search indexing and ranking lag is unavoidable.
- **Meaningful money is a ~12–24 month horizon.** Realistic outcome spread:
  - ~60% — stays small (≈£0–£300/yr); a learning asset.
  - ~30% — reaches £50–£300/mo in year one and compounds.
  - ~10% — a tool ranks well, 50k+ visits/mo, £1–3k+/mo.
- This does **not** beat a 2–3 month clock. That was a deliberate, informed trade-off.
- The one part that is **not** automatable is earning links/authority — budget ~1 hr/quarter.

If anyone (including a future me) presents this as fast or passive-with-no-setup,
that is hype. The grounded case is: low cost, low ongoing effort, real but slow upside.

---

## 🔴 Your irreducible one-time setup (~2–3 hrs, once)

Nothing here can be done by an agent — it needs your identity, money or accounts.
Everything is driven by GitHub **repository secrets** so no code changes are needed.

**Brand chosen: Figurely — domain `figurely.co.uk`.** It's baked in as the default,
so even before secrets the build is correctly branded; secrets still override.

1. **Buy `figurely.co.uk`** (~£5/yr). Cloudflare Registrar or Namecheap.
2. **Create a GitHub repo** (public = free unlimited CI) and push this folder (already
   a local git repo — see bottom).
3. **Cloudflare Pages**: create a free account → create a Pages project → connect the
   GitHub repo. Get a Cloudflare **API token** + **account ID**.
4. **Add GitHub repo secrets** (Settings → Secrets → Actions) — copy-paste:
   - `SITE_NAME` = `Figurely`
   - `SITE_URL` = `https://figurely.co.uk`
   - `CONTACT_EMAIL` = a mailbox on the domain, e.g. `hello@figurely.co.uk` (AdSense review looks for a contact route)
   - `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, optional `CLOUDFLARE_PROJECT`
   - `INDEXNOW_KEY` = `e143124b55280ed80f731438a2e284c2` (pre-generated for you)
   - Later: `ADSENSE_CLIENT` (after AdSense approval), `AFF_ACCOUNTING_URL` (affiliate link)
5. **Push to `main`** → GitHub Actions builds, tests, runs the quality gate, and deploys
   to Cloudflare automatically. The site is live.
6. **Google Search Console**: add the domain, verify (DNS TXT), submit `/sitemap.xml`,
   request indexing on the ~14 launch pages.
7. **Bing Webmaster Tools**: add the domain, submit the sitemap.
8. **AdSense** (do this *after* the site is live and indexed, ~4–8 weeks in — applying
   to an unindexed site invites a thin-content rejection): create an account, complete
   the UK W-8BEN tax form, add `ADSENSE_CLIENT` as a secret, push (ad code then injects
   automatically — it is intentionally absent until then). In the AdSense dashboard,
   **enable Google's consent management (CMP)** so the EEA/UK consent prompt is shown —
   the privacy policy already in the site references this and AdSense requires it for
   UK/EU traffic. (Optional polish: replace `src/static/og.svg` with a 1200×630 PNG —
   some social platforms don't render SVG share images; not a launch blocker.)

A `/privacy/` policy and `/terms/` page are already built and linked in the footer
(AdSense requires a privacy policy; it discloses the ad/affiliate cookies and that the
calculators send no data anywhere).

All identity/payment (AdSense payout, HMRC self-assessment if earnings >£1,000/yr) is
**private** — there is no public personal brand anywhere on the site.

---

## 🟢 Steady-state: what you actually do (~1–2 hrs/month)

- **Batch-approve new tool/guide ideas** an agent proposes (~25 min/mo).
- **Act on a Search Console alert** only if one fires.
- **~1 hr/quarter** light outreach so a few real sites link to a tool (the only
  non-automatable lever — see `AGENT-SOP.md`).
- **~45 min/yr** UK self-assessment, only if earnings exceed £1,000/yr.

No daily anything. No calls. No client work.

---

## 🚦 Decision gates (don't pour effort into a dead niche)

- **Month 4–6:** real impressions + first non-brand rankings in Search Console?
  Healthy → keep compounding. Flat with zero traction → iterate the niche/tools
  *before* adding more (an agent session can do this).
- **Month 9–12:** revenue trend vs the 60/30/10 spread above → scale, expand into
  the higher-RPM Phase-2 tools (see plan), or stop. Decide on evidence, not hope.

---

## What's in the box (launch corpus)

- **8 calculators** (`/tools/`): break-even, margin & markup, cash-flow runway, ROI,
  freelancer day-rate, CAC & LTV, conversion-rate & revenue, business-loan repayment.
- **5 in-depth guides** (`/guides/`) cross-linked to the calculators.
- **About page** establishing methodology/trust.
- Every calculator's maths is a pure function with **unit tests (47 passing)**; the
  same function runs in the browser. JSON-LD, sitemap, IndexNow, and a hard
  **quality gate** that blocks any thin/duplicate page from ever deploying.

## Local commands

```
npm install
npm run serve   # local preview at http://localhost:8080
npm run ci      # clean build + all tests + quality gate (what CI runs)
```

## Extending it (the passive growth engine)

Future agent sessions add tools/guides and refresh content via `AGENT-SOP.md`.
The publishing rule is structural: a tool/page only ships when its content +
compute + tests are complete and the quality gate passes. **Never weaken the
quality gate to make a build pass** — it is the asset's protection against
deindexing and AdSense rejection.

Full rationale and the research behind every decision: the approved plan at
`C:\Users\greg\.claude\plans\you-are-the-most-deep-kay.md`.
