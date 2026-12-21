const SITE_URL = "https://faheem506pk.vercel.app";

// Search and AI crawlers are welcome on all public pages. Only the admin area and the internal API stay private.
// AI crawlers are listed by name so the intent is explicit: this is a portfolio, and being found and cited by
// assistants such as ChatGPT, Claude, Perplexity and Google's AI features is a goal. /llms.txt gives them a
// clean summary of the site.
const PRIVATE_PATHS = ["/mfiadmin/", "/api/"];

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
