import type { MetadataRoute } from "next";
import { AI_BOTS, AI_SEARCH_BOTS } from "@/lib/bots";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // AI training crawlers: no access at all.
      { userAgent: AI_BOTS, disallow: "/" },
      // AI search (ChatGPT, Claude, Perplexity): public pages only, so CoachKhoj can be found and cited.
      { userAgent: AI_SEARCH_BOTS, allow: "/", disallow: ["/dashboard", "/admin", "/login", "/auth/", "/claim/", "/verify/", "/api/"] },
      // Search engines: public pages only.
      { userAgent: "*", allow: "/", disallow: ["/dashboard", "/admin", "/login", "/auth/", "/claim/", "/verify/", "/api/"] },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
