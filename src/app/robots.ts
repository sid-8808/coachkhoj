import type { MetadataRoute } from "next";
import { AI_BOTS } from "@/lib/bots";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // AI training and answer bots: no access at all.
      { userAgent: AI_BOTS, disallow: "/" },
      // Search engines: public pages only.
      { userAgent: "*", allow: "/", disallow: ["/dashboard", "/admin", "/login", "/auth/", "/claim/", "/verify/", "/api/"] },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
