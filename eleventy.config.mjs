// Eleventy build configuration.
// Stack note: Eleventy (Node) was chosen over Hugo (Go) so the entire codebase —
// build, templates, client tools, tests — is one language with one dependency.
// This minimises "build rot", which is an explicit risk in the venture plan.

export default function (eleventyConfig) {
  // Static assets shipped as-is (CSS, per-tool JS modules, IndexNow key, etc.)
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });

  // --- Filters -------------------------------------------------------------

  // Absolute URL builder for canonical tags, sitemap and JSON-LD.
  eleventyConfig.addFilter("absUrl", (path, base) => {
    const b = String(base || "").replace(/\/+$/, "");
    const p = String(path || "/");
    return b + (p.startsWith("/") ? p : "/" + p);
  });

  // ISO date (YYYY-MM-DD) for sitemap <lastmod> and Article schema.
  eleventyConfig.addFilter("isoDate", (d) =>
    (d ? new Date(d) : new Date()).toISOString().slice(0, 10)
  );

  // Safe JSON for inline JSON-LD (prevents </script> breakout).
  eleventyConfig.addFilter("jsonld", (obj) =>
    JSON.stringify(obj).replace(/</g, "\\u003c")
  );

  // Slugify a category name → stable token for per-category theming.
  eleventyConfig.addFilter("catSlug", (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  );

  // Group an array of objects by a key, preserving first-seen order.
  eleventyConfig.addFilter("groupBy", (arr, key) => {
    const order = [];
    const map = new Map();
    for (const item of arr || []) {
      const k = item[key];
      if (!map.has(k)) { map.set(k, []); order.push(k); }
      map.get(k).push(item);
    }
    return order.map((k) => ({ key: k, items: map.get(k) }));
  });

  // Resolve a tool's affiliate slots against env vars. A slot renders ONLY if
  // its env var holds a real URL, so unconfigured links are simply absent
  // (never broken/empty). Add a link by setting a CI secret — no code change.
  eleventyConfig.addFilter("resolveAff", (list) =>
    (list || [])
      .map((a) => {
        const v = a.urlEnv && process.env[a.urlEnv];
        return v && /^https?:\/\//.test(v)
          ? { label: a.label, note: a.note, url: v }
          : null;
      })
      .filter(Boolean)
  );

  // Resolve a tool's related-tool ids to live tool objects.
  eleventyConfig.addFilter("byIds", (tools, ids) =>
    (ids || []).map((id) => (tools || []).find((t) => t.id === id)).filter(Boolean)
  );

  // Build the JSON-LD @graph (WebApplication + FAQPage + BreadcrumbList) for a
  // tool page. homeUrl is the site root (absolute).
  eleventyConfig.addFilter("toolLd", (tool, absoluteUrl, homeUrl) => ({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.name,
        url: absoluteUrl,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
        description: tool.seoDescription,
      },
      {
        "@type": "FAQPage",
        mainEntity: (tool.faq || []).map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Calculators", item: (homeUrl || "").replace(/\/+$/, "") + "/" },
          { "@type": "ListItem", position: 2, name: tool.name, item: absoluteUrl },
        ],
      },
    ],
  }));

  // --- Collections ---------------------------------------------------------

  eleventyConfig.addCollection("guides", (api) =>
    api.getFilteredByGlob("src/content/**/*.md").sort((a, b) =>
      (a.data.title || "").localeCompare(b.data.title || "")
    )
  );

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    templateFormats: ["njk", "md", "11ty.js"],
  };
}
