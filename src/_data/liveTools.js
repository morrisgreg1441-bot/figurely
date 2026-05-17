// Only tools whose content + compute module + tests are complete are published.
// Drafts are structurally excluded from pages and the sitemap so nothing thin
// ever ships (protects AdSense approval and prevents deindexing).
import tools from "./tools.js";

export default tools.filter((t) => t.status === "live");
