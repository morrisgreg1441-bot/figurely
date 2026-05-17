// Submits the site's URLs to IndexNow (Bing, Yandex, et al.) after deploy.
// Google ignores IndexNow and crawls from the sitemap instead — that's fine
// and expected. No-op unless INDEXNOW_KEY and SITE_URL are set. Zero deps.

import { readFile } from "node:fs/promises";

const key = process.env.INDEXNOW_KEY;
const site = (process.env.SITE_URL || "").replace(/\/+$/, "");
if (!key || !site) {
  console.log("IndexNow: skipped (INDEXNOW_KEY / SITE_URL not set).");
  process.exit(0);
}

const xml = await readFile("_site/sitemap.xml", "utf8");
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length) {
  console.log("IndexNow: no URLs in sitemap, nothing to submit.");
  process.exit(0);
}

const host = new URL(site).host;
const res = await fetch("https://api.indexnow.org/IndexNow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host,
    key,
    keyLocation: `${site}/${key}.txt`,
    urlList,
  }),
});

console.log(`IndexNow: submitted ${urlList.length} URLs — HTTP ${res.status}`);
// A non-2xx from IndexNow must not fail the deploy (search-engine side issue).
process.exit(0);
