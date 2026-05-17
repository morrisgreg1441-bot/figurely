// Site-wide configuration. Everything brand/identity/monetisation related is
// driven by environment variables with safe placeholder fallbacks, so the site
// builds cleanly BEFORE the operator has chosen a domain or been approved for
// AdSense. Nothing here hardcodes an unverified brand (same discipline applied
// to the prior venture's domain choice).

const env = process.env;

export default {
  // Brand chosen 2026-05-17: "Figurely" / figurely.co.uk. Still env-overridable
  // (CI secrets win) so staging/renames need no code change.
  name: env.SITE_NAME || "Figurely",
  url: (env.SITE_URL || "https://figurely.co.uk").replace(/\/+$/, ""),
  tagline: env.SITE_TAGLINE || "Free calculators for running a small business.",
  description:
    env.SITE_DESCRIPTION ||
    "Fast, accurate, free calculators for UK small-business owners and freelancers — break-even, margins, pricing, cash flow and more. No sign-up.",
  locale: "en-GB",

  // AdSense: only rendered when a real publisher id is present. An empty/partial
  // tag would fail review and look broken, so absence is the correct default.
  adsenseClient: env.ADSENSE_CLIENT || "",

  // Contact address (AdSense review looks for a contact route; also used in
  // the privacy notice). Operator sets CONTACT_EMAIL once the mailbox exists.
  contactEmail: env.CONTACT_EMAIL || "",

  // IndexNow key (also written to /<key>.txt by the static asset). Set in CI.
  indexNowKey: env.INDEXNOW_KEY || "",

  // Build metadata.
  buildDate: new Date().toISOString(),

  // Generic affiliate disclosure (FTC/ASA-safe) shown wherever affiliate links appear.
  affiliateDisclosure:
    "Some links are affiliate links: if you sign up we may earn a commission at no extra cost to you. We only suggest tools relevant to the calculation.",
};
