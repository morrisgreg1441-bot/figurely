// =============================================================================
// TOOL CATALOG — single source of truth for the locked launch niche.
//
// Niche: UK small-business / finance-OPERATIONS calculators. Deliberately
// non-YMYL (lower authority bar for a new site) and stable math (no annual
// HMRC-correctness maintenance) — see the approved plan.
//
// PUBLISHING RULE (structural anti-thin-content safeguard):
//   Only tools with status:"live" are built into pages & the sitemap.
//   A tool goes "live" ONLY when its rich content fields are complete and its
//   compute module + unit tests exist. Drafts are never published thin. This
//   is what protects AdSense approval and prevents deindexing.
//
// Each tool's pure math lives in  src/static/js/tools/<id>.js  as an ESM module
// exporting  compute(values) -> outputs . The SAME function is imported by the
// browser runtime AND the Node tests, so what users run is exactly what's tested.
//
// Field contract per tool:
//   id, status, name, category, seoTitle, seoDescription, keywords[],
//   inputs[{id,label,type,default,min?,max?,step?,suffix?,help?}],
//   outputs[{id,label,kind:"currency"|"number"|"percent"|"text",help?}],
//   intro, howItWorks, example, assumptions (HTML), faq[{q,a}],
//   affiliate[{label,note,urlEnv}], related[toolId,...]
// =============================================================================

const tools = [
  {
    id: "break-even-calculator",
    status: "live",
    name: "Break-Even Point Calculator",
    category: "Pricing & profit",
    seoTitle: "Break-Even Calculator (UK) — Units & Revenue to Break Even",
    seoDescription:
      "Work out exactly how many units and how much revenue you need to cover your costs. Free, instant, no sign-up. Built for UK small businesses.",
    keywords: [
      "break-even calculator",
      "break even point",
      "how many units to break even",
      "break-even revenue",
      "fixed and variable costs",
    ],
    inputs: [
      { id: "fixedCosts", label: "Total fixed costs", type: "number", default: 5000, min: 0, step: 100, suffix: "£", help: "Costs that don't change with volume over the period: rent, salaries, software, insurance." },
      { id: "pricePerUnit", label: "Selling price per unit", type: "number", default: 25, min: 0, step: 0.5, suffix: "£", help: "What the customer pays for one unit (excl. VAT)." },
      { id: "variableCostPerUnit", label: "Variable cost per unit", type: "number", default: 10, min: 0, step: 0.5, suffix: "£", help: "Cost that occurs per unit sold: materials, packaging, payment fees, shipping." },
    ],
    outputs: [
      { id: "breakEvenUnits", label: "Units to break even", kind: "number", primary: true },
      { id: "breakEvenRevenue", label: "Revenue to break even", kind: "currency", primary: true },
      { id: "contributionMargin", label: "Contribution per unit", kind: "currency", help: "Price minus variable cost — what each sale contributes to fixed costs." },
      { id: "contributionMarginRatio", label: "Contribution margin", kind: "percent", help: "Share of each sale price left after variable cost." },
    ],
    visual: { kind: "progress", value: "contributionMarginRatio", max: 100, caption: "Each sale's price is" },
    presets: [
      { label: "Café", values: { fixedCosts: 4000, pricePerUnit: 3.5, variableCostPerUnit: 1.2 } },
      { label: "E-commerce", values: { fixedCosts: 2500, pricePerUnit: 30, variableCostPerUnit: 18 } },
      { label: "SaaS", values: { fixedCosts: 9000, pricePerUnit: 49, variableCostPerUnit: 6 } },
    ],
    intro:
      "<p>The break-even point is the moment a product or business stops losing money and starts covering its costs. Below it, every day costs you money; above it, every sale is contributing to profit. Knowing the exact number — in units <em>and</em> in revenue — turns vague anxiety about pricing into a concrete target you can plan around.</p>" +
      "<p>This calculator uses the contribution-margin method, the same approach taught in management accounting. You enter your fixed costs for a period, your selling price, and the variable cost of producing one unit. It returns the contribution each unit makes towards fixed costs, the number of units you must sell to break even, and the revenue that represents. Prices are treated as ex-VAT, and the method is set out in full below with a worked example so you can verify it.</p>",
    howItWorks:
      "<p>Two formulas do all the work:</p>" +
      "<p><strong>Contribution per unit</strong> = selling price − variable cost per unit. This is the slice of every sale left over after the costs that scale with volume.</p>" +
      "<p><strong>Break-even units</strong> = total fixed costs ÷ contribution per unit. Each unit chips away at fixed costs by its contribution; divide and you get how many units clear them entirely. <strong>Break-even revenue</strong> is simply that unit figure × the selling price. If the contribution per unit is zero or negative, there is no break-even point at any volume — selling more loses more — and the calculator says so explicitly instead of returning a misleading number.</p>",
    example:
      "<p>Suppose fixed costs of £5,000 for the quarter, a selling price of £25, and a variable cost of £10 per unit. Contribution per unit = £25 − £10 = £15. Break-even units = £5,000 ÷ £15 = 334 units (always rounded up — 333 would still be fractionally short). Break-even revenue = 334 × £25 = £8,350. So you need 334 sales in the quarter before the business is in profit; sale 335 onward each adds £15 of profit.</p>",
    assumptions:
      "<ul><li>Prices are treated as excluding VAT. If you sell VAT-inclusive, enter the ex-VAT price.</li><li>A single average product is assumed. For a mixed range, run it per product or use a weighted average contribution.</li><li>Costs are assumed linear (fixed stay fixed across the relevant range; variable scale per unit). Step changes in capacity aren't modelled.</li></ul>",
    faq: [
      { q: "What's the difference between break-even in units and in revenue?", a: "Units tells you how many sales you need; revenue tells you the turnover that represents. Revenue is just break-even units multiplied by your selling price — useful when you think in turnover targets rather than unit counts." },
      { q: "Why is the unit figure rounded up?", a: "Selling a fractional unit isn't possible, and the exact figure is usually not a whole number. Rounding down would leave you marginally short of covering fixed costs, so the honest answer is always the next whole unit." },
      { q: "What if my contribution per unit is negative?", a: "Then every sale loses money on top of fixed costs and there is no break-even volume — the fix is pricing or variable cost, not selling more. The calculator flags this rather than returning a nonsensical number." },
      { q: "Do I include my own salary in fixed costs?", a: "If you need to pay yourself to keep the business running, treating it as a fixed cost gives a more honest break-even. Many owners run a version with and without it to see both floors." },
    ],
    affiliate: [
      { label: "Track costs automatically with accounting software", note: "Cloud bookkeeping that separates fixed vs variable costs for you.", urlEnv: "AFF_ACCOUNTING_URL" },
    ],
    related: ["margin-markup-calculator", "cash-flow-runway-calculator", "roi-calculator"],
  },

  {
    id: "margin-markup-calculator",
    status: "live",
    name: "Margin & Markup Calculator",
    category: "Pricing & profit",
    seoTitle: "Margin & Markup Calculator (UK) — Margin vs Markup",
    seoDescription:
      "Turn a cost and a sale price into profit, gross margin % and markup % instantly. See exactly why margin and markup differ. Free, no sign-up, UK ex-VAT.",
    keywords: [
      "margin calculator",
      "markup calculator",
      "margin vs markup",
      "gross profit margin",
      "markup percentage",
    ],
    inputs: [
      { id: "costPrice", label: "Cost price", type: "number", default: 60, min: 0, step: 0.5, suffix: "£", help: "What it costs you to buy or make one unit (excl. VAT): materials, landed cost, or wholesale price." },
      { id: "salePrice", label: "Sale price", type: "number", default: 100, min: 0, step: 0.5, suffix: "£", help: "What the customer pays for one unit (excl. VAT) — your headline selling price before any tax." },
    ],
    outputs: [
      { id: "profit", label: "Profit per unit", kind: "currency", primary: true, help: "Sale price minus cost price — the cash each sale leaves you before fixed overheads. A negative figure means you're selling at a loss." },
      { id: "grossMargin", label: "Gross margin", kind: "percent", primary: true, help: "Profit as a percentage of the sale price — what slice of your revenue you actually keep." },
      { id: "markup", label: "Markup", kind: "percent", help: "Profit as a percentage of the cost price — how much you added on top of cost to set the price." },
    ],
    visual: { kind: "progress", value: "grossMargin", max: 100, caption: "Of each sale you keep" },
    presets: [
      { label: "Retail", values: { costPrice: 12, salePrice: 24 } },
      { label: "Wholesale", values: { costPrice: 80, salePrice: 95 } },
      { label: "Services", values: { costPrice: 50, salePrice: 250 } },
    ],
    intro:
      "<p>Margin and markup describe the same gap between cost and price, but they measure it against different things — and confusing the two is the single most common pricing mistake small businesses make. <strong>Margin</strong> is profit as a percentage of the <em>sale price</em>; <strong>markup</strong> is the same profit as a percentage of the <em>cost</em>. A product bought for £60 and sold for £100 carries a 40% margin but a 66.67% markup. Neither figure is wrong — they answer different questions — but treating a target margin as if it were a markup quietly leaves money on the table on every single sale.</p>" +
      "<p>This calculator takes just two numbers — your cost price and your sale price — and returns the profit per unit alongside both percentages side by side, so you can see exactly how they relate. It is built for UK small businesses, retailers and freelancers: prices are treated as ex-VAT, the maths is shown in plain English below, and a negative result is reported honestly rather than hidden, so you can spot a loss-making line before it spreads across your catalogue.</p>",
    howItWorks:
      "<p>Three plain calculations do all the work:</p>" +
      "<p><strong>Profit per unit</strong> = sale price − cost price. This is the cash each sale leaves before fixed overheads. It can be negative — if cost exceeds price you're selling at a loss — and the calculator shows that figure rather than clamping it to zero.</p>" +
      "<p><strong>Gross margin</strong> = profit ÷ sale price × 100. It expresses profit as a share of the money the customer hands over, so it can never exceed 100%. If the sale price is £0 the figure is undefined, so the calculator says so instead of dividing by zero.</p>" +
      "<p><strong>Markup</strong> = profit ÷ cost price × 100. It expresses the same profit as a share of what the item cost you, and it has no upper limit. If the cost price is £0 the markup is undefined and is flagged rather than shown as a misleading number.</p>",
    example:
      "<p>Suppose a unit costs you £60 and you sell it for £100. Profit per unit = £100 − £60 = £40. Gross margin = £40 ÷ £100 × 100 = 40% — you keep 40p of every £1 of revenue. Markup = £40 ÷ £60 × 100 = 66.67% — you added roughly two-thirds on top of cost to reach the price. Notice the same £40 produces two very different percentages: if you had set the price by applying a 40% markup to the £60 cost you'd have charged only £84, not £100, and earned £16 less per unit. That £16 gap, repeated across thousands of sales, is why the distinction matters.</p>",
    assumptions:
      "<ul><li>Prices are treated as excluding VAT. If you trade VAT-inclusive, enter the ex-VAT cost and ex-VAT sale price so the percentages aren't distorted by tax.</li><li>Only the direct cost of one unit is used. This is a gross figure — it does not deduct fixed overheads, marketing, returns or payment fees, so true net profit is lower.</li><li>A single product at a single price is assumed. For a mixed range, run each line separately or use a weighted average cost and price.</li></ul>",
    faq: [
      { q: "What's the difference between margin and markup?", a: "Both measure the gap between cost and price, but against different bases. Margin is profit as a percentage of the sale price; markup is the same profit as a percentage of the cost. A £60 cost sold for £100 is a 40% margin but a 66.67% markup — same money, different denominator." },
      { q: "Which one should I use to set my prices?", a: "Most businesses set prices by applying a markup to cost, then check the resulting margin to confirm it's healthy enough to cover overheads. Margin is the better number for comparing profitability across products of different prices." },
      { q: "Can margin ever be more than 100%?", a: "No. Margin is profit divided by sale price, so the most you can keep is the whole price — 100%. Markup has no ceiling, because profit can be many times the cost, which is why high-markup figures look so much larger than the margin." },
      { q: "What does a negative result mean?", a: "It means the cost price is higher than the sale price, so you lose money on every unit. The calculator shows the negative profit, margin and markup deliberately, so a loss-making product is obvious rather than hidden behind a zero." },
    ],
    affiliate: [
      { label: "Track costs and margins automatically with accounting software", note: "Records cost and sale prices so your margins update automatically instead of in spreadsheets.", urlEnv: "AFF_ACCOUNTING_URL" },
    ],
    related: ["break-even-calculator", "freelancer-day-rate-calculator", "roi-calculator"],
  },

  {
    id: "cash-flow-runway-calculator",
    status: "live",
    name: "Cash Flow Runway Calculator",
    category: "Cash flow",
    seoTitle: "Cash Flow Runway Calculator (UK) — Months of Runway",
    seoDescription:
      "Work out how many months of cash you have left from your balance, monthly costs and revenue. Free, instant, no sign-up. Built for UK small businesses.",
    keywords: [
      "runway calculator",
      "cash runway",
      "burn rate",
      "months of runway",
      "cash flow runway",
      "how long will my cash last",
    ],
    inputs: [
      { id: "cashOnHand", label: "Cash on hand", type: "number", default: 30000, min: 0, step: 1000, suffix: "£", help: "The total cash you can actually spend today: bank balance plus anything liquid you'd genuinely use to keep going." },
      { id: "monthlyExpenses", label: "Monthly expenses", type: "number", default: 12000, min: 0, step: 500, suffix: "£", help: "Everything that leaves the account in a typical month: salaries, rent, software, contractors, your own drawings." },
      { id: "monthlyRevenue", label: "Monthly revenue", type: "number", default: 4000, min: 0, step: 500, suffix: "£", help: "Cash you reliably collect each month. Use money actually received, not invoiced — late payers don't extend runway." },
    ],
    outputs: [
      { id: "runwayMonths", label: "Runway (months)", kind: "number", primary: true, help: "How many months your cash lasts at the current net burn before it reaches zero." },
      { id: "monthlyNetBurn", label: "Monthly net burn", kind: "currency", help: "Expenses minus revenue — the cash you lose each month after what you bring in." },
      { id: "runwayWeeks", label: "Runway (weeks)", kind: "number", help: "The same runway expressed in weeks (≈4.345 weeks per month) for shorter, sharper planning." },
    ],
    visual: { kind: "meter", value: "runwayMonths", max: 18, benchmark: 6, benchmarkLabel: "6-month floor", caption: "Months of runway" },
    presets: [
      { label: "Pre-revenue startup", values: { cashOnHand: 50000, monthlyExpenses: 9000, monthlyRevenue: 0 } },
      { label: "Growing", values: { cashOnHand: 80000, monthlyExpenses: 18000, monthlyRevenue: 11000 } },
      { label: "Tight month", values: { cashOnHand: 12000, monthlyExpenses: 7500, monthlyRevenue: 2000 } },
    ],
    intro:
      "<p>Runway is the number that quietly kills businesses. Not a bad product, not weak demand — running out of cash before any of that gets fixed. A company can be growing, profitable on paper, and full of promising pipeline, yet still fail simply because the bank balance hit zero on a Tuesday and payroll was due on the Friday. Runway is how many months stand between you and that Tuesday, and it is the single figure every founder should be able to recite from memory.</p>" +
      "<p>This calculator works it out the way investors and CFOs do: net monthly burn against cash in the bank. You enter the cash you can actually spend, what leaves the account in a typical month, and the revenue you genuinely collect. It returns your monthly net burn, your runway in months, and the same figure in weeks for tighter situations. It is built for UK small businesses and freelancers, the logic is explained in full below, and it is honest about what it can't see — when revenue covers costs it tells you cash isn't the constraint rather than printing a meaningless number.</p>",
    howItWorks:
      "<p>Two short formulas do all the work:</p>" +
      "<p><strong>Monthly net burn</strong> = monthly expenses − monthly revenue. This is the real rate cash leaves the business once the money coming in is netted off. Revenue doesn't have to cover costs for the figure to be useful — it just reduces how fast the balance falls.</p>" +
      "<p><strong>Runway (months)</strong> = cash on hand ÷ monthly net burn. Each month consumes one net-burn's worth of cash; divide and you get how many months the balance survives. <strong>Runway (weeks)</strong> is that same figure × 4.345 (the average number of weeks in a month), useful when you're counting down rather than planning quarters. If revenue meets or beats expenses, net burn is zero or negative — there is no cash-limited runway at all — and the calculator says so plainly instead of dividing by zero or returning a misleading number.</p>",
    example:
      "<p>Suppose you have £30,000 in the bank, monthly expenses of £12,000, and monthly revenue of £4,000. Monthly net burn = £12,000 − £4,000 = £8,000. Runway = £30,000 ÷ £8,000 = 3.75 months, which is 3.75 × 4.345 ≈ 16.3 weeks. So at this rate the account empties in just under four months. That's the planning horizon: every decision about hiring, spending, or fundraising has to fit inside roughly sixteen weeks, and lifting revenue or trimming expenses both directly extend it.</p>",
    assumptions:
      "<ul><li>Burn is assumed steady. A one-off bill, tax payment, or seasonal dip will shorten real runway — re-run it whenever your monthly pattern changes.</li><li>No funding events are modelled: a loan, grant, or investment isn't counted until the cash is actually in your balance.</li><li>Figures are treated as cash, ex-VAT and net of what you collect. Invoiced-but-unpaid revenue doesn't extend runway; only money received does.</li></ul>",
    faq: [
      { q: "What's a healthy runway?", a: "A common rule of thumb is to keep at least 6 months, and 12–18 months is comfortable for a funded business. Under 3 months is a red flag that should be driving urgent decisions. The right floor depends on how predictable your revenue and costs are — volatile businesses need more." },
      { q: "What's the difference between burn rate and net burn?", a: "Gross burn is everything you spend in a month. Net burn subtracts the revenue you collect, so it reflects the actual rate your cash falls. This calculator uses net burn because that's what determines how long your balance really lasts." },
      { q: "Why does it say there's no runway when I'm profitable?", a: "If revenue meets or exceeds expenses your net burn is zero or negative, so cash isn't being depleted and runway isn't limited by it. Returning a months figure there would be meaningless, so the calculator flags it instead." },
      { q: "Should I include my own salary or drawings in expenses?", a: "Yes — if you need to take money out to keep going, it's a real outflow and ignoring it overstates runway. Many owners run it twice, with and without drawings, to see both the true floor and the bare-survival floor." },
    ],
    affiliate: [
      { label: "Track cash flow automatically with accounting software", note: "Shows live burn and bank balance so your runway is a current figure, not a monthly guess.", urlEnv: "AFF_ACCOUNTING_URL" },
    ],
    related: ["break-even-calculator", "business-loan-repayment-calculator", "roi-calculator"],
  },

  {
    id: "roi-calculator",
    status: "live",
    name: "ROI Calculator",
    category: "Investment & returns",
    seoTitle: "ROI Calculator (UK) — Return on Investment & Annualised",
    seoDescription:
      "Work out return on investment, net profit and annualised ROI so you can compare time-bound investments fairly. Free, instant, no sign-up. UK small businesses.",
    keywords: [
      "roi calculator",
      "return on investment",
      "annualised roi",
      "marketing roi",
      "roi formula",
      "annualized return",
    ],
    inputs: [
      { id: "initialInvestment", label: "Initial investment", type: "number", default: 1000, min: 0, step: 100, suffix: "£", help: "The total amount you put in up front: capital, ad spend, equipment, or project cost." },
      { id: "amountReturned", label: "Total amount returned", type: "number", default: 1300, min: 0, step: 100, suffix: "£", help: "The total value you receive back, including the return of your original capital — not just the gain." },
      { id: "holdingPeriodMonths", label: "Holding period (months)", type: "number", default: 24, min: 0, step: 1, help: "How long your money was tied up, in months. Used to annualise the return so different time spans can be compared." },
    ],
    outputs: [
      { id: "roi", label: "ROI", kind: "percent", primary: true, help: "Net profit as a percentage of the initial investment — the headline return over the whole period." },
      { id: "annualisedRoi", label: "Annualised ROI", kind: "percent", primary: true, help: "The equivalent return per year, so a 6-month and a 3-year investment can be compared on a level footing." },
      { id: "netProfit", label: "Net profit", kind: "currency", help: "Total returned minus what you put in. Negative means the investment lost money." },
    ],
    visual: {
      kind: "split",
      parts: [
        { value: "initialInvestment", label: "Invested" },
        { value: "netProfit", label: "Profit" },
      ],
      caption: "Money in vs profit",
    },
    presets: [
      { label: "Marketing campaign", values: { initialInvestment: 2000, amountReturned: 5000, holdingPeriodMonths: 6 } },
      { label: "Equipment", values: { initialInvestment: 8000, amountReturned: 12000, holdingPeriodMonths: 36 } },
      { label: "Long-term project", values: { initialInvestment: 25000, amountReturned: 60000, holdingPeriodMonths: 48 } },
    ],
    intro:
      "<p>Return on investment (ROI) is the single most common way to judge whether money you committed actually did its job. It expresses your gain as a percentage of what you put in, so a £300 profit on £1,000 and a £3,000 profit on £10,000 can be compared directly — both are a 30% return. That makes ROI a fast, universal sanity check for everything from a marketing campaign to a piece of equipment to a stake in a project.</p>" +
      "<p>Plain ROI has one blind spot: it ignores time. Earning 30% in twelve months is very different from earning 30% over three years, yet the headline figure is identical. That is why this calculator also reports <strong>annualised ROI</strong> — the equivalent yearly rate, found by compounding the total return over the holding period. Annualised ROI is what lets you fairly compare a quick six-month win against a slow multi-year hold, or rank several opportunities that each ran for a different length of time. Enter your initial outlay, the total amount you got back, and how many months your money was tied up; the annualisation formula is written out below with a worked example.</p>",
    howItWorks:
      "<p>Three figures are derived from your inputs:</p>" +
      "<p><strong>Net profit</strong> = total amount returned − initial investment. The amount returned is the full value you received back, including the return of your original capital, so net profit is the true gain (or loss).</p>" +
      "<p><strong>ROI</strong> = net profit ÷ initial investment × 100. This is the headline return over the entire holding period, regardless of how long that was. If the initial investment is zero or less, ROI is undefined (you cannot divide by it) and the calculator says so instead of returning a meaningless figure.</p>" +
      "<p><strong>Annualised ROI</strong> = ((amount returned ÷ initial investment) ^ (12 ÷ holding period in months) − 1) × 100. This compounds the total multiple into a per-year rate. When the holding period is exactly 12 months it equals plain ROI; for longer periods it is lower, and for shorter periods it is higher, because the same total gain is spread over a different amount of time. It is only shown when the investment, the return and the period are all positive.</p>",
    example:
      "<p>Suppose you invest £1,000 in a campaign and receive £1,300 back after 24 months. Net profit = £1,300 − £1,000 = £300. ROI = £300 ÷ £1,000 × 100 = 30% over the whole two years. To annualise: (1,300 ÷ 1,000) ^ (12 ÷ 24) − 1 = 1.3 ^ 0.5 − 1 = 0.1402, i.e. an annualised ROI of about 14.02% per year. Notice the headline 30% looks strong, but spread over two years it is only ~14% a year — exactly the comparison annualising is designed to surface. Had the same £300 been earned in 12 months, both figures would read 30%.</p>",
    assumptions:
      "<ul><li>This is general business guidance, not investment, financial or tax advice. It ignores tax, fees and risk — two investments with the same ROI can carry very different risk.</li><li>The amount returned must be the <em>total</em> value received back including your original capital, not just the profit, or ROI will be overstated.</li><li>Annualised ROI assumes a single lump-sum in and a single lump-sum out, with no interim cash flows; for staged or recurring contributions a cash-flow (IRR) approach is more accurate.</li></ul>",
    faq: [
      { q: "Why is annualised ROI different from plain ROI?", a: "Plain ROI measures the total return over however long the money was committed, ignoring time. Annualised ROI converts that into an equivalent yearly rate by compounding, so a 30% gain over two years becomes ~14% a year. They only match when the holding period is exactly twelve months." },
      { q: "Do I enter just the profit or the full amount I got back?", a: "Enter the full amount returned, including the return of your original capital. If you invested £1,000 and ended with £1,300 in hand, enter £1,300 — the calculator works out the £300 profit for you. Entering only the profit would inflate the result." },
      { q: "Can ROI be negative?", a: "Yes. If the amount returned is less than the initial investment, net profit and ROI are negative — the investment lost money. The calculator shows the negative figure honestly rather than hiding it." },
      { q: "Is this investment advice?", a: "No. It is a general business calculator for measuring returns on things like campaigns, equipment or projects. It does not account for tax, fees or risk and is not a recommendation to make any particular investment — treat it as a measurement tool, not advice." },
    ],
    affiliate: [
      { label: "Track investment returns with accounting software", note: "Records what you put in and what came back, so returns stay current without a spreadsheet.", urlEnv: "AFF_ACCOUNTING_URL" },
    ],
    related: ["break-even-calculator", "margin-markup-calculator", "cac-ltv-calculator"],
  },

  {
    id: "freelancer-day-rate-calculator",
    status: "live",
    name: "Freelancer Day Rate Calculator",
    category: "Pricing & profit",
    seoTitle: "Freelancer Day Rate Calculator (UK) — Set Your Rate",
    seoDescription:
      "Work out the day rate and hourly rate you must charge to hit your target income after business costs. Free, instant, UK-focused. No sign-up.",
    keywords: [
      "day rate calculator",
      "freelance rate",
      "contractor day rate",
      "hourly rate from salary",
      "freelancer day rate calculator",
      "how to set a freelance day rate",
    ],
    inputs: [
      { id: "targetAnnualIncome", label: "Target annual income", type: "number", default: 45000, min: 0, step: 1000, suffix: "£", help: "The pre-tax earnings you want the business to generate for you over a year — the equivalent of a salary, before tax and National Insurance. Not your post-tax take-home." },
      { id: "annualBusinessCosts", label: "Annual business costs", type: "number", default: 6000, min: 0, step: 100, suffix: "£", help: "Yearly overheads the rate must also cover: software, equipment, insurance, accountant, training, subscriptions. Exclude your own pay (that's the income figure above)." },
      { id: "billableDaysPerYear", label: "Billable days per year", type: "number", default: 220, min: 0, step: 1, help: "Days you realistically expect to invoice — far fewer than working days once you remove holiday, sickness, admin, marketing and gaps between clients." },
      { id: "hoursPerDay", label: "Billable hours per day", type: "number", default: 7.5, min: 0, step: 0.5, help: "Chargeable hours in a working day. Used only to convert the day rate into an equivalent hourly rate." },
    ],
    outputs: [
      { id: "dayRate", label: "Day rate", kind: "currency", primary: true, help: "Required annual billing divided by the days you can actually bill." },
      { id: "hourlyRate", label: "Equivalent hourly rate", kind: "currency", primary: true, help: "The day rate spread across your billable hours — useful for hourly contracts." },
      { id: "requiredAnnualBilling", label: "Required annual billing", kind: "currency", help: "Total you must invoice in a year — your target income plus all business costs." },
    ],
    visual: {
      kind: "split",
      parts: [
        { value: "targetAnnualIncome", label: "Your income" },
        { value: "annualBusinessCosts", label: "Business costs" },
      ],
      caption: "What your billing must cover",
    },
    presets: [
      { label: "New freelancer", values: { targetAnnualIncome: 35000, annualBusinessCosts: 4000, billableDaysPerYear: 180, hoursPerDay: 7 } },
      { label: "Established", values: { targetAnnualIncome: 60000, annualBusinessCosts: 9000, billableDaysPerYear: 220, hoursPerDay: 7.5 } },
      { label: "Part-time", values: { targetAnnualIncome: 22000, annualBusinessCosts: 3000, billableDaysPerYear: 110, hoursPerDay: 6 } },
    ],
    intro:
      "<p>The classic freelancer pricing mistake is dividing a target salary by the number of working days in a year — roughly 260 — and quoting that as a day rate. It feels logical and it is badly wrong. It ignores that you cannot bill every working day: holiday, illness, admin, invoicing, marketing, proposals, training and the dead time between contracts all eat into the year. It also ignores that, unlike an employee, you personally pay for software, equipment, insurance, an accountant and your own pension. Price off 260 days and zero overheads and you have quietly signed up to earn far less than the salary you were aiming for, while carrying all the risk of self-employment.</p>" +
      "<p>This calculator works the problem backwards from the answer you actually care about. You state the pre-tax income you want the business to produce for you and the yearly cost of running it; it adds those together to get the total you must invoice, then divides by the days you can <em>realistically</em> bill — not the days you could theoretically work. The result is a defensible day rate and an equivalent hourly rate. One honest caveat up front: this is rate-setting arithmetic for UK freelancers and contractors, not tax advice — income tax and National Insurance are out of scope; see the assumptions.</p>",
    howItWorks:
      "<p>Three steps, all transparent:</p>" +
      "<p><strong>Required annual billing</strong> = target annual income + annual business costs. This is the turnover the business must produce so that, after paying its overheads, what's left equals the income you wanted.</p>" +
      "<p><strong>Day rate</strong> = required annual billing ÷ billable days per year. Spreading the total you must invoice across only the days you can actually charge for is the step the naïve 260-day method skips. If you enter zero billable days the calculator asks for a realistic number instead of dividing by zero.</p>" +
      "<p><strong>Equivalent hourly rate</strong> = day rate ÷ billable hours per day. This is purely a conversion for hourly engagements; if the day rate can't be computed, the hourly figure carries the same caveat rather than showing a misleading number.</p>",
    example:
      "<p>Suppose you want a £45,000 pre-tax income and your yearly business costs (software, insurance, accountant, equipment) come to £6,000. Required annual billing = £45,000 + £6,000 = £51,000. You estimate you can realistically bill 220 days a year once holiday, admin and pipeline gaps are removed. Day rate = £51,000 ÷ 220 = £231.82. Across a 7.5-hour billable day that is £231.82 ÷ 7.5 = £30.91 per hour. Note how far this is from the naïve sum: £45,000 ÷ 260 working days = £173 — a rate that would leave you roughly £13,000 short once costs and unbillable days are accounted for.</p>",
    assumptions:
      "<ul>" +
      "<li><strong>Not tax advice.</strong> The figures are pre-tax business billing. Income tax, National Insurance, VAT and pension contributions are deliberately ignored — treat \"target income\" as the pre-tax earnings the business must generate, and take separate advice on what you keep after tax.</li>" +
      "<li><strong>Billable days are far fewer than working days.</strong> A year has ~260 working days but most freelancers bill 200–230 after holiday, sickness, admin, marketing and gaps between clients. Be honest here — optimism inflates the day rate you'll actually achieve and understates the one you should charge.</li>" +
      "<li><strong>Costs and income are annual and steady.</strong> A single average year is modelled. Lumpy equipment purchases, ramp-up periods, or a deliberate profit margin on top of your salary aren't included — add them to costs or income if you want them in the rate.</li>" +
      "</ul>",
    faq: [
      { q: "How many billable days should I assume?", a: "Start from ~260 working days, then subtract holiday (often 25–30 days), public holidays (~8), an allowance for sickness, and crucially the unbillable time you spend on admin, invoicing, marketing, proposals and gaps between contracts. Most established freelancers land at 200–230 billable days; newer ones, lower. Use a figure you can defend, not the one that makes the rate look good." },
      { q: "Is \"target income\" before or after tax?", a: "Before tax. It is the pre-tax earnings the business must produce for you — the rough equivalent of a gross salary. This tool deliberately ignores income tax and National Insurance because they depend on your circumstances; treat the output as a billing target and take separate tax advice on take-home." },
      { q: "Why not just divide my old salary by 260?", a: "Because you can't bill 260 days and, unlike an employee, you fund your own software, equipment, insurance, pension and accountant. Dividing salary by 260 with no costs typically underprices you by 25–40%. Working backwards from required billing over realistic billable days is the honest method." },
      { q: "Should I add a profit margin on top?", a: "This calculator covers your income and costs — it gets you to break-even on the life you want, not to a business surplus or a buffer for lean months. If you want a margin for reinvestment or risk, add it to either the target income or the business costs and the rate will reflect it." },
    ],
    affiliate: [
      { label: "Track freelance income and costs with accounting software", note: "Cloud bookkeeping that separates business overheads and shows what you've actually billed.", urlEnv: "AFF_ACCOUNTING_URL" },
    ],
    related: ["margin-markup-calculator", "break-even-calculator", "roi-calculator"],
  },

  {
    id: "cac-ltv-calculator",
    status: "live",
    name: "CAC & LTV Calculator",
    category: "Growth metrics",
    seoTitle: "CAC & LTV Calculator (UK) — LTV to CAC Ratio & Payback",
    seoDescription:
      "Work out customer acquisition cost, lifetime value, your LTV:CAC ratio and CAC payback period. Free, instant, no sign-up. Built for UK small businesses.",
    keywords: [
      "cac calculator",
      "ltv calculator",
      "ltv to cac ratio",
      "customer acquisition cost",
      "customer lifetime value",
      "cac payback period",
    ],
    inputs: [
      { id: "marketingSpend", label: "Total sales & marketing spend", type: "number", default: 5000, min: 0, step: 100, suffix: "£", help: "Everything spent winning customers in the period: ads, tools, agency fees, and the cost of sales/marketing staff time." },
      { id: "newCustomersAcquired", label: "New customers acquired", type: "number", default: 50, min: 0, step: 1, help: "How many genuinely new paying customers that spend brought in over the same period." },
      { id: "avgMonthlyRevenuePerCustomer", label: "Average monthly revenue per customer", type: "number", default: 40, min: 0, step: 1, suffix: "£", help: "Typical revenue one customer pays you per month (ex-VAT). For one-off sales, use the sale value and set lifespan to 1." },
      { id: "grossMarginPct", label: "Gross margin", type: "number", default: 75, min: 0, max: 100, step: 1, suffix: "%", help: "Share of revenue left after the direct cost of delivering it (hosting, support, fulfilment). 70 means 70%." },
      { id: "avgCustomerLifespanMonths", label: "Average customer lifespan", type: "number", default: 18, min: 0, step: 1, help: "How many months an average customer stays before churning. Roughly 1 ÷ monthly churn rate if you track churn." },
    ],
    outputs: [
      { id: "cac", label: "Customer acquisition cost (CAC)", kind: "currency", primary: true, help: "Average cost to win one new customer — spend divided by customers acquired." },
      { id: "ltvCacRatio", label: "LTV : CAC ratio", kind: "number", primary: true, help: "How many pounds of lifetime gross profit each pound of acquisition spend buys back." },
      { id: "ltv", label: "Customer lifetime value (LTV)", kind: "currency", help: "Gross-profit value of an average customer over their whole lifespan." },
      { id: "cacPaybackMonths", label: "CAC payback period (months)", kind: "number", help: "Months of gross profit from one customer needed to earn back what they cost to acquire." },
    ],
    visual: { kind: "meter", value: "ltvCacRatio", max: 6, benchmark: 3, benchmarkLabel: "3:1 rule of thumb", caption: "LTV : CAC" },
    presets: [
      { label: "Healthy SaaS", values: { marketingSpend: 5000, newCustomersAcquired: 50, avgMonthlyRevenuePerCustomer: 40, grossMarginPct: 80, avgCustomerLifespanMonths: 24 } },
      { label: "Thin margins", values: { marketingSpend: 8000, newCustomersAcquired: 40, avgMonthlyRevenuePerCustomer: 60, grossMarginPct: 35, avgCustomerLifespanMonths: 12 } },
      { label: "Early stage", values: { marketingSpend: 3000, newCustomersAcquired: 12, avgMonthlyRevenuePerCustomer: 35, grossMarginPct: 70, avgCustomerLifespanMonths: 9 } },
    ],
    intro:
      "<p>Almost every growing business spends money to win customers — on ads, content, sales effort, agencies and tools — and earns it back slowly, one invoice at a time. <strong>CAC</strong> (customer acquisition cost) is what it costs you, on average, to win one new customer. <strong>LTV</strong> (customer lifetime value) is the gross profit an average customer generates before they leave. The relationship between the two decides whether growth makes you richer or simply burns cash faster: if you spend more acquiring a customer than they will ever be worth, scaling marketing only deepens the hole.</p>" +
      "<p>This calculator turns five plain inputs into the four numbers investors and operators actually look at: CAC, LTV, the LTV:CAC ratio, and the CAC payback period — the number of months before an acquired customer has paid back their own acquisition cost. It uses a gross-margin-based LTV (not raw revenue), because a pound of revenue you spend most of delivering is not a pound you can reinvest in growth. Prices are treated as ex-VAT and revenue as a steady monthly figure; each formula is set out below with a worked example.</p>",
    howItWorks:
      "<p>Four formulas, all transparent:</p>" +
      "<p><strong>CAC</strong> = total sales &amp; marketing spend ÷ new customers acquired (over the same period). If no customers were acquired, CAC is undefined and the calculator says so rather than dividing by zero.</p>" +
      "<p><strong>LTV</strong> = average monthly revenue per customer × gross margin × average lifespan in months. Multiplying by gross margin is deliberate: it values the profit a customer brings, not the turnover, so the comparison with CAC is honest.</p>" +
      "<p><strong>LTV:CAC ratio</strong> = LTV ÷ CAC. A common rule of thumb is that healthy SaaS-style businesses aim for roughly 3:1 — but treat that as a heuristic, not a law: it ignores your growth stage, margins, payback speed and how the figure was measured.</p>" +
      "<p><strong>CAC payback (months)</strong> = CAC ÷ monthly gross profit per customer (monthly revenue × gross margin). It answers a cash-flow question the ratio hides: how long your money is tied up before a customer becomes self-funding.</p>",
    example:
      "<p>Suppose you spent £5,000 on sales and marketing last quarter and acquired 50 customers. CAC = £5,000 ÷ 50 = £100. An average customer pays £40/month at a 75% gross margin and stays 18 months. Monthly gross profit per customer = £40 × 75% = £30. LTV = £30 × 18 = £540. LTV:CAC = £540 ÷ £100 = 5.4 — comfortably above the 3:1 rule of thumb. CAC payback = £100 ÷ £30 = 3.33 months, so each customer funds their own acquisition in about a quarter and is pure contribution after that.</p>",
    assumptions:
      "<ul><li>Revenue is treated as a steady monthly figure — no expansion, discounting or seasonality is modelled. For one-off sales, enter the sale value and set lifespan to 1 month.</li><li>LTV is gross-margin-based, not revenue-based, and ignores ongoing service/retention costs beyond gross margin and the time value of money — so it is a planning estimate, not a discounted valuation.</li><li>The 3:1 LTV:CAC benchmark is an industry heuristic, not a rule. Early-stage, high-margin or fast-payback businesses can rationally run lower; it should never override your own cash-flow judgement.</li></ul>",
    faq: [
      { q: "Is a 3:1 LTV:CAC ratio actually good?", a: "It is a widely cited rule of thumb for subscription businesses — roughly, below 1:1 you lose money on every customer, around 3:1 is often considered healthy, and very high ratios can signal underinvestment in growth. But it is a heuristic, not a target you must hit: it ignores payback speed, margin profile and growth stage. Use it as a sanity check alongside CAC payback, not as a verdict." },
      { q: "What should I include in marketing spend?", a: "Everything spent to acquire customers in the period: ad budget, content and SEO costs, software, agency or freelancer fees, and a fair share of the salaries of people doing sales and marketing. Leaving out staff time flatters CAC and makes growth look cheaper than it is." },
      { q: "Why does LTV use gross margin instead of revenue?", a: "A pound of revenue you spend most of delivering is not a pound you can reinvest in winning the next customer. Multiplying by gross margin values the profit a customer actually frees up, so comparing it against CAC is an honest comparison rather than a flattering one." },
      { q: "Why does CAC payback matter if the ratio looks healthy?", a: "The ratio can look great while cash is tied up for a long time. A 6:1 ratio with an 18-month payback can starve a small business of cash long before the lifetime value arrives. Payback months tell you how long your acquisition money is locked up — often the more urgent number for an owner-funded business." },
    ],
    affiliate: [
      { label: "Track acquisition costs with accounting software", note: "Separates sales & marketing spend in your books so CAC is based on real figures.", urlEnv: "AFF_ACCOUNTING_URL" },
    ],
    related: ["conversion-rate-revenue-calculator", "roi-calculator", "margin-markup-calculator"],
  },

  {
    id: "conversion-rate-revenue-calculator",
    status: "live",
    name: "Conversion Rate & Revenue Calculator",
    category: "Growth metrics",
    seoTitle: "Conversion Rate & Revenue Calculator (UK) — Free Tool",
    seoDescription:
      "Turn visitors, conversions and order value into your conversion rate, revenue per visitor and the revenue uplift a higher conversion rate would unlock. Free, instant.",
    keywords: [
      "conversion rate calculator",
      "revenue uplift",
      "conversion rate optimisation",
      "revenue per visitor",
      "ecommerce conversion rate",
      "what-if conversion rate",
    ],
    inputs: [
      { id: "visitors", label: "Visitors (sessions)", type: "number", default: 10000, min: 0, step: 100, help: "Total visitors or sessions for the period you're measuring — match this to the same window as conversions." },
      { id: "conversions", label: "Conversions", type: "number", default: 200, min: 0, step: 1, help: "Number of completed goals in the period: orders, sign-ups, or qualified leads — whatever you count as a 'win'." },
      { id: "avgOrderValue", label: "Average order value", type: "number", default: 50, min: 0, step: 1, suffix: "£", help: "Average revenue per conversion (ex-VAT). For lead-gen, use the average value of a converted lead." },
      { id: "targetConversionRate", label: "Target conversion rate (what-if)", type: "number", default: 3, min: 0, step: 0.1, suffix: "%", help: "Optional: a conversion rate you're aiming for. The tool projects the revenue that rate would produce at the same traffic and order value." },
    ],
    outputs: [
      { id: "conversionRate", label: "Conversion rate", kind: "percent", primary: true, help: "Conversions ÷ visitors. The single most leveraged number in your funnel." },
      { id: "revenue", label: "Revenue", kind: "currency", primary: true, help: "Conversions × average order value for the period." },
      { id: "revenuePerVisitor", label: "Revenue per visitor", kind: "currency", help: "Revenue ÷ visitors — what every single visit is worth on average, and the figure to grow." },
      { id: "projectedRevenue", label: "Projected revenue at target rate", kind: "currency", help: "Revenue if the same traffic converted at your target rate, holding order value constant." },
      { id: "revenueUplift", label: "Revenue uplift", kind: "currency", help: "Extra revenue the target rate would unlock versus today — the prize for optimisation work." },
    ],
    visual: {
      kind: "split",
      parts: [
        { value: "revenue", label: "Now" },
        { value: "revenueUplift", label: "Uplift at target" },
      ],
      caption: "Revenue now vs the target-rate gain",
    },
    presets: [
      { label: "Ecommerce store", values: { visitors: 25000, conversions: 500, avgOrderValue: 45, targetConversionRate: 3 } },
      { label: "Lead-gen site", values: { visitors: 8000, conversions: 240, avgOrderValue: 120, targetConversionRate: 4 } },
      { label: "High-ticket", values: { visitors: 3000, conversions: 24, avgOrderValue: 1800, targetConversionRate: 1.5 } },
    ],
    intro:
      "<p>Conversion rate is the highest-leverage number most small businesses never calculate properly. It compresses everything your funnel does — the offer, the page, the checkout, the trust signals — into one figure: of the people who arrived, how many acted. Because revenue is traffic × conversion rate × order value, a small move in the middle term flows straight to the bottom line without spending a penny more on acquiring visitors. A site converting at 2% that reaches 3% has not improved by 1 percentage point in any trivial sense; it has increased revenue from the same traffic by 50%.</p>" +
      "<p>This calculator makes that compounding concrete. Enter your visitors, conversions and average order value and it returns your current conversion rate, total revenue, and revenue per visitor — the number that tells you what a single visit is actually worth. Add a target conversion rate and it projects the revenue that rate would produce on today's traffic, and the uplift over where you are now. It is built for UK small businesses and is deliberately transparent: the formulas are below, the assumptions are stated honestly, and where a figure can't be computed sensibly the tool says so rather than showing a misleading number.</p>",
    howItWorks:
      "<p>Four formulas, all plain arithmetic:</p>" +
      "<p><strong>Conversion rate</strong> = conversions ÷ visitors × 100. The share of visits that converted, as a percentage.</p>" +
      "<p><strong>Revenue</strong> = conversions × average order value. <strong>Revenue per visitor</strong> = revenue ÷ visitors — the same as conversion rate × average order value, and the cleanest single measure of how hard your traffic works.</p>" +
      "<p><strong>Projected revenue</strong> = visitors × (target rate ÷ 100) × average order value, holding traffic and order value fixed so you isolate the effect of conversion alone. <strong>Revenue uplift</strong> = projected revenue − current revenue. If visitors are zero the rate and per-visitor figures can't be formed, and if no target rate above 0% is given the projection is left blank rather than guessed.</p>",
    example:
      "<p>Suppose 10,000 visitors in a month, 200 conversions, and an average order value of £50. Conversion rate = 200 ÷ 10,000 × 100 = 2%. Revenue = 200 × £50 = £10,000. Revenue per visitor = £10,000 ÷ 10,000 = £1.00 — every visit is worth a pound. Now run the what-if: a target conversion rate of 3% on the same 10,000 visitors gives projected revenue of 10,000 × 0.03 × £50 = £15,000, a revenue uplift of £5,000 a month — £60,000 a year — from the same traffic budget. That gap is the business case for conversion-rate optimisation.</p>",
    assumptions:
      "<ul><li>Average order value is held constant as the conversion rate changes; in practice a higher rate can pull in lower-intent buyers, so the projection assumes a correlation that is not guaranteed — treat it as an upper-bound scenario, not a forecast.</li><li>Visitors and conversions must cover the same period and the same definition of a conversion; mixing windows or counting micro-conversions inflates the rate.</li><li>It is a single-segment, point-in-time model: it doesn't account for seasonality, traffic-source mix, returning vs new visitors, or statistical significance of any change.</li></ul>",
    faq: [
      { q: "What's a good conversion rate?", a: "There is no universal number — it depends heavily on industry, traffic source, price point and what you count as a conversion. Ecommerce often sits around 1–3%, lead-gen pages higher. The figure that matters is your own trend over time: the most useful benchmark is last quarter, not someone else's site." },
      { q: "Should I count visitors or sessions?", a: "Either, as long as you're consistent and conversions are measured the same way. Sessions are the common default in analytics tools. The key is that the numerator and denominator describe the same population over the same window." },
      { q: "Why does revenue per visitor matter more than conversion rate alone?", a: "Conversion rate ignores order value; a site can lift its rate while attracting cheaper orders and end up no better off. Revenue per visitor blends both, so it's the cleaner single target when you're optimising the whole funnel rather than just the checkout step." },
      { q: "Is the projected uplift a guarantee?", a: "No. It's a what-if that holds traffic and order value constant and assumes the higher rate is achievable without diluting order value. It quantifies the prize to justify optimisation work; whether you reach the target rate depends on the changes you actually make and testing them properly." },
    ],
    affiliate: [
      { label: "Track revenue and costs automatically with accounting software", note: "Cloud bookkeeping that ties conversion-driven revenue back to your margins.", urlEnv: "AFF_ACCOUNTING_URL" },
    ],
    related: ["cac-ltv-calculator", "margin-markup-calculator", "break-even-calculator"],
  },

  {
    id: "business-loan-repayment-calculator",
    status: "live",
    name: "Business Loan Repayment Calculator",
    category: "Cash flow",
    seoTitle: "Business Loan Repayment Calculator (UK) — Monthly & Total",
    seoDescription:
      "Work out the monthly repayment, total repaid and total interest on a UK business loan. Standard amortisation, instant, free, no sign-up. Representative only.",
    keywords: [
      "business loan calculator",
      "loan repayment calculator",
      "amortisation",
      "total interest",
      "monthly loan repayment",
      "cost of borrowing",
    ],
    inputs: [
      { id: "loanAmount", label: "Loan amount", type: "number", default: 20000, min: 0, step: 500, suffix: "£", help: "The principal you're borrowing, before any arrangement fees." },
      { id: "annualInterestRatePct", label: "Annual interest rate", type: "number", default: 9, min: 0, step: 0.1, suffix: "%", help: "The nominal annual rate quoted by the lender. Enter 0 for an interest-free facility." },
      { id: "termMonths", label: "Term", type: "number", default: 36, min: 1, step: 1, suffix: "months", help: "How many monthly instalments the loan is repaid over (e.g. 36 = 3 years)." },
    ],
    outputs: [
      { id: "monthlyRepayment", label: "Monthly repayment", kind: "currency", primary: true, help: "The fixed amount due each month — principal plus interest combined." },
      { id: "totalInterest", label: "Total interest", kind: "currency", primary: true, help: "Total repaid minus the amount borrowed — the price of the borrowing itself." },
      { id: "totalRepaid", label: "Total repaid", kind: "currency", help: "Every instalment added up over the full term — the true cash cost of the loan." },
    ],
    visual: {
      kind: "split",
      parts: [
        { value: "loanAmount", label: "Principal" },
        { value: "totalInterest", label: "Interest" },
      ],
      caption: "What you repay: principal vs interest",
    },
    presets: [
      { label: "Equipment loan", values: { loanAmount: 20000, annualInterestRatePct: 9, termMonths: 36 } },
      { label: "Working capital", values: { loanAmount: 50000, annualInterestRatePct: 11.5, termMonths: 60 } },
      { label: "Interest-free (0%)", values: { loanAmount: 10000, annualInterestRatePct: 0, termMonths: 12 } },
    ],
    intro:
      "<p>Borrowing to fund stock, equipment or growth only makes sense if the repayment fits your cash flow and the total cost is one you'd knowingly accept. The headline monthly figure is what hits your bank account every month, so it has to sit comfortably alongside rent, payroll and tax — a repayment that looks affordable in a spreadsheet can still strangle a business in a slow month. This calculator gives you that monthly number instantly so you can sense-check a loan against your real cash position before you commit to it.</p>" +
      "<p>Just as important is the figure most loan adverts bury: the <em>total</em> you'll repay and how much of that is pure interest. Two loans with similar monthly payments can differ by thousands once you add up every instalment over the term, because a longer term lowers the monthly figure while quietly increasing the total cost of borrowing. Seeing the monthly payment, the total repaid and the total interest side by side turns an abstract rate into a concrete trade-off you can actually weigh. This is repayment maths only — it is not a quote, a lending decision, or financial advice.</p>",
    howItWorks:
      "<p>The calculator uses standard loan amortisation — the same equal-instalment method banks use, where every monthly payment is identical but the split between interest and principal shifts over time.</p>" +
      "<p>First the annual rate is converted to a monthly rate: <strong>r = annual rate ÷ 100 ÷ 12</strong>. Then the fixed monthly repayment is <strong>P × r ÷ (1 − (1 + r)<sup>−n</sup>)</strong>, where <strong>P</strong> is the loan amount and <strong>n</strong> is the number of monthly instalments. <strong>Total repaid</strong> is simply the monthly repayment × n, and <strong>total interest</strong> is the total repaid minus the original amount borrowed.</p>" +
      "<p>If the interest rate is 0% (a genuine interest-free facility), the amortisation formula breaks down mathematically, so the calculator instead splits the principal evenly: <strong>monthly repayment = P ÷ n</strong>, with total interest of exactly £0. A zero rate is treated as valid; a zero loan amount or zero term is not, because there is no meaningful loan to model.</p>",
    example:
      "<p>Suppose you borrow £20,000 at 9% per year over 36 months. The monthly rate is 9 ÷ 100 ÷ 12 = 0.0075. The monthly repayment is £20,000 × 0.0075 ÷ (1 − 1.0075<sup>−36</sup>) = £635.99. Over 36 months that's a total repaid of £635.99 × 36 = £22,895.64, of which £22,895.64 − £20,000 = £2,895.64 is interest. So the £20,000 of useful cash actually costs you nearly £2,900 — useful to know before you sign, and worth comparing against a shorter term that raises the monthly figure but cuts that interest bill.</p>",
    assumptions:
      "<ul><li>A fixed interest rate and equal monthly instalments (standard amortisation) are assumed — variable-rate, interest-only or balloon structures are not modelled.</li><li>No arrangement fees, broker fees, insurance or early-repayment charges are included, so the real cost of a fee-bearing loan will be higher than shown.</li><li>This is representative repayment maths for planning only — not a quote, a credit decision, an APR/APRC figure, or financial advice. Always rely on the lender's own illustration before committing.</li></ul>",
    faq: [
      { q: "Does this include arrangement fees?", a: "No. The calculator models only the repayment of the principal plus interest. Arrangement fees, broker fees and insurance are excluded, so a fee-bearing loan will cost more in practice than the total shown here. Add any fees separately when comparing offers." },
      { q: "Why does a longer term lower my monthly payment but cost more overall?", a: "Spreading the same principal over more instalments shrinks each payment, but interest accrues for longer, so the total interest — and therefore the total repaid — rises. The monthly figure and the total cost pull in opposite directions, which is exactly why both are shown." },
      { q: "Can I enter a 0% interest rate?", a: "Yes. A genuine interest-free facility is valid: the calculator splits the principal evenly across the term and reports total interest of £0. Only a zero loan amount or zero term is rejected, because there's no loan to model." },
      { q: "Is the result the same as the APR the lender quotes?", a: "Not necessarily. APR/APRC bundles in fees and uses a regulated calculation method. This tool uses the nominal rate you enter on the principal alone, so treat it as a planning estimate, not the lender's official figure." },
    ],
    affiliate: [
      { label: "Track loan repayments in your accounts", note: "Cloud bookkeeping that records loan interest and principal so your cash flow stays accurate.", urlEnv: "AFF_ACCOUNTING_URL" },
    ],
    related: ["cash-flow-runway-calculator", "break-even-calculator", "roi-calculator"],
  },
];

export default tools;
