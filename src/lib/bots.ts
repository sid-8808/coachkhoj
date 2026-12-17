/** AI answer-engine bots that fetch pages to show and cite them in search results (ChatGPT, Claude, Perplexity search). Allowed. */
export const AI_SEARCH_BOTS = ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"];

/** AI crawlers that collect content to train models. Blocked. */
export const AI_BOTS = [
  "GPTBot", "CCBot", "ClaudeBot", "Claude-Web", "anthropic-ai", "Google-Extended", "Bytespider", "Amazonbot",
  "Applebot-Extended", "meta-externalagent", "FacebookBot", "Diffbot", "cohere-ai", "cohere-training-data-crawler",
  "ImagesiftBot", "Omgilibot", "Omgili", "Timpibot", "YouBot", "AI2Bot", "Ai2Bot-Dolma", "PetalBot", "Kangaroo Bot",
  "Scrapy", "img2dataset",
];

/** SEO and data-mining crawlers, plus scripted HTTP clients. Blocked at the edge. */
const SCRAPERS = [
  "AhrefsBot", "SemrushBot", "MJ12bot", "DotBot", "DataForSeoBot", "BLEXBot", "SeekportBot", "serpstatbot", "Barkrowler",
  "python-requests", "python-urllib", "aiohttp", "httpx", "curl/", "Wget", "Go-http-client", "node-fetch", "axios",
  "okhttp", "Java/", "libwww-perl", "HeadlessChrome", "PhantomJS", "Puppeteer", "Playwright", "Selenium", "colly", "HTTrack",
];

const BLOCK = new RegExp(AI_BOTS.concat(SCRAPERS).map((s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|"), "i");

export function isBlockedAgent(ua: string | null) {
  if (!ua || ua.length < 10) return true; // empty or junk user agents
  return BLOCK.test(ua);
}
