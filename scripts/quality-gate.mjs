// =============================================================================
// QUALITY GATE — the structural anti-thin-content / anti-deindexing safeguard.
//
// Runs against the built _site after every build. It FAILS the build
// (exit 1) if any indexable page is too thin or near-duplicate of another.
// This is what protects AdSense approval and Google standing; it is not
// optional and must never be weakened to "make the build pass".
//
// Pure Node, zero dependencies (keeps the stack rot-proof). The generated
// HTML is well-formed and predictable, so regex extraction is sufficient.
// =============================================================================

import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const SITE_DIR = "_site";

// Pages deliberately kept out of the sitemap (not indexable). Everything else
// that is built MUST be discoverable, or the search-only model silently leaks.
const SITEMAP_EXEMPT = new Set(["/404.html"]);

// Minimum words of real <main> content for a content/tool page. The launch
// tools run well over this; the threshold exists to reject thin pages.
const MIN_WORDS = Number(process.env.QG_MIN_WORDS || 450);

// Pages whose job is navigation, not content — exempt from the word count
// but STILL checked for accidental duplication.
const SHORT_PAGE_ALLOWLIST = new Set(["/", "/guides/", "/404.html"]);

// Jaccard similarity (on 5-word shingles) above this between two indexable
// pages = near-duplicate = fail. Programmatic pages must be genuinely distinct.
const MAX_SIMILARITY = Number(process.env.QG_MAX_SIM || 0.8);

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

function urlFor(file) {
  let u = file.slice(SITE_DIR.length).replace(/\\/g, "/");
  u = u.replace(/index\.html$/, "");
  return u === "" ? "/" : u;
}

function mainText(html) {
  const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const region = m ? m[1] : "";
  return region
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function words(text) {
  return text.toLowerCase().match(/[a-z0-9£%]+/g) || [];
}

function shingles(ws, n = 5) {
  const s = new Set();
  for (let i = 0; i + n <= ws.length; i++) s.add(ws.slice(i, i + n).join(" "));
  return s;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

const files = await walk(SITE_DIR);
const failures = [];
const pages = [];

for (const f of files) {
  const url = urlFor(f);
  const text = mainText(await readFile(f, "utf8"));
  const ws = words(text);
  const isShort = SHORT_PAGE_ALLOWLIST.has(url);

  if (!isShort && ws.length < MIN_WORDS) {
    failures.push(`THIN  ${url} — ${ws.length} content words (min ${MIN_WORDS})`);
  }
  if (!isShort) pages.push({ url, sh: shingles(ws) });
}

for (let i = 0; i < pages.length; i++) {
  for (let j = i + 1; j < pages.length; j++) {
    const sim = jaccard(pages[i].sh, pages[j].sh);
    if (sim > MAX_SIMILARITY) {
      failures.push(
        `DUPE  ${pages[i].url} ≈ ${pages[j].url} — ${(sim * 100).toFixed(0)}% similar (max ${(MAX_SIMILARITY * 100).toFixed(0)}%)`
      );
    }
  }
}

// --- Sitemap coverage: every built, indexable page must be in sitemap.xml ----
// (Catches the class of bug where paginated pages silently fall out of the
//  sitemap — fatal for an organic-search-only asset.)
let sitemapPaths = new Set();
try {
  const xml = await readFile(join(SITE_DIR, "sitemap.xml"), "utf8");
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    let p = m[1].replace(/^https?:\/\/[^/]+/, "");
    if (!p.endsWith("/") && !p.includes(".")) p += "/";
    sitemapPaths.add(p || "/");
  }
} catch {
  failures.push("SITEMAP  _site/sitemap.xml missing or unreadable");
}
for (const f of files) {
  const url = urlFor(f);
  if (SITEMAP_EXEMPT.has(url)) continue;
  if (!sitemapPaths.has(url)) {
    failures.push(`SITEMAP  ${url} is built but absent from sitemap.xml (undiscoverable)`);
  }
}

if (failures.length) {
  console.error(`\n✗ Quality gate FAILED — ${failures.length} issue(s):\n`);
  for (const x of failures) console.error("  " + x);
  console.error("\nThin or duplicate pages must never be published. Fix or keep the tool status:\"draft\".\n");
  process.exit(1);
}

console.log(`✓ Quality gate passed — ${files.length} pages, ${pages.length} content-checked.`);
