const SITE_URL = "https://faheem506pk.vercel.app";

// Search and AI crawlers are welcome on all public pages. The admin area and the internal API are kept out of indexes.
// AI crawlers are listed by name so the intent is explicit: this is a portfolio, and being found and cited by
// assistants such as ChatGPT, Claude, Perplexity and Google's AI features is a goal. /llms.txt gives them a
// clean summary of the site.
// The admin path is intentionally NOT listed here. Listing it advertises where the admin is, and a Disallow stops
// crawlers from ever seeing the noindex tag, so a linked URL could still be indexed. Admin pages and the API send
// a noindex header and meta tag instead (see next.config.mjs and src/middleware.js). Only the API is also disallowed
// here, to save crawl time; it returns JSON and is never linked.
const PRIVATE_PATHS = ["/api/"];

const AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "CCBot",
];

export default function robots() {
  return {
    rules: [
      { userAgent: AI_AND_SEARCH_BOTS, allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
