import type { MetadataRoute } from "next";
import { getAllPublishedCoachSlugs, getOpenJobs, getPosts, getSportCityCounts, getSports, getVerifiedOrgs } from "@/lib/data";
import { getMatchAnalyses } from "@/lib/matches";
import { ESPORTS_ENABLED, SITE, absoluteUrl, seoSlug } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [sports, counts, coaches, posts, orgs, jobs, matches] = await Promise.all([getSports(), getSportCityCounts(), getAllPublishedCoachSlugs(), getPosts(1000), getVerifiedOrgs(), getOpenJobs(), getMatchAnalyses(undefined, 1000)]);
  const now = new Date();

  const staticPages = ["/", "/coaches", "/coach-of-the-day", "/for-coaches", "/blog", "/match-analysis", "/coach-stories", "/national-coaches", "/jobs", "/organisations", "/learn", "/about", "/nominate", "/contact", "/privacy", "/terms", "/content-policy", "/security"].map((p) => ({
    url: absoluteUrl(p),
    lastModified: now,
    changeFrequency: (p === "/" || p === "/coach-of-the-day" ? "daily" : "weekly") as "daily" | "weekly",
    priority: p === "/" ? 1 : 0.7,
  }));

  const sportTotals = new Map<string, number>();
  counts.forEach((c) => sportTotals.set(c.sport_slug, (sportTotals.get(c.sport_slug) ?? 0) + c.coaches));

  return [
    ...staticPages,
    ...sports
      .filter((s) => (sportTotals.get(s.slug) ?? 0) >= SITE.minCoachesToIndex && (s.slug !== "esports" || ESPORTS_ENABLED))
      .map((s) => ({ url: absoluteUrl(`/${seoSlug(s.slug)}`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...counts
      .filter((c) => c.coaches >= SITE.minCoachesToIndex && c.sport_slug !== "esports")
      .map((c) => ({ url: absoluteUrl(`/${seoSlug(c.sport_slug, c.city_slug)}`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...coaches.filter((c) => c.indexable !== false).map((c) => ({ url: absoluteUrl(`/coach/${c.slug}`), lastModified: new Date(c.updated_at), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...orgs.map((o) => ({ url: absoluteUrl(`/org/${o.slug}`), lastModified: new Date(o.updated_at), changeFrequency: "weekly" as const, priority: 0.6 })),
    ...jobs.map((j) => ({ url: absoluteUrl(`/jobs/${j.id}`), lastModified: new Date(j.created_at), changeFrequency: "daily" as const, priority: 0.6 })),
    ...posts.map((p) => ({ url: absoluteUrl(`/${p.kind === "story" ? "coach-stories" : "blog"}/${p.slug}`), lastModified: new Date(p.updated_at), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...matches.map((m) => ({ url: absoluteUrl(`/match-analysis/${m.slug}`), lastModified: new Date(m.updated_at), changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
