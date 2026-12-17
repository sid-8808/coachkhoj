/** AI crawlers and scrapers that may not use CoachKhoj content. Search engines (Google, Bing) are allowed. */
export const AI_BOTS = [
  "GPTBot", "ChatGPT-User", "OAI-SearchBot", "CCBot", "ClaudeBot", "Claude-Web", "anthropic-ai", "Google-Extended",
  "PerplexityBot", "Perplexity-User", "Bytespider", "Amazonbot", "Applebot-Extended", "meta-externalagent", "FacebookBot",
  "Diffbot", "cohere-ai", "cohere-training-data-crawler", "ImagesiftBot", "Omgilibot", "Omgili", "Timpibot", "YouBot",
  "AI2Bot", "Ai2Bot-Dolma", "PetalBot", "MistralAI-User", "DuckAssistBot", "Kangaroo Bot", "Scrapy", "img2dataset",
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
