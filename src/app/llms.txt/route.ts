import { getEsportsTitles, getLearningResources, getNationalCoaches, getPosts, getSportCityCounts, getSports, searchCoaches } from "@/lib/data";
import { getMatchAnalyses, scoreline } from "@/lib/matches";
import { ESPORTS_ENABLED, SITE, absoluteUrl, seoSlug } from "@/lib/site";

export const revalidate = 86400;

/** Guide for AI search engines: what CoachKhoj is, key facts with dates, and where the useful pages are. */
export async function GET() {
  const [sports, counts, courses, stories, guides, national, all] = await Promise.all([
    getSports(),
    getSportCityCounts(),
    getLearningResources(),
    getPosts(50, "story"),
    getPosts(50, "guide"),
    getNationalCoaches(),
    searchCoaches({ limit: 1 }),
  ]);
  const matches = await getMatchAnalyses(undefined, 20);
  const esportsTitles = (await getEsportsTitles()).filter((t) => t.slug !== "pubg-mobile");
  const perSport = new Map<string, number>();
  for (const r of counts) perSport.set(r.sport_slug, (perSport.get(r.sport_slug) ?? 0) + r.coaches);
  const live = sports.filter((s) => s.slug !== "esports" && (perSport.get(s.slug) ?? 0) > 0).sort((a, b) => (perSport.get(b.slug) ?? 0) - (perSport.get(a.slug) ?? 0));
  const cityPages = counts.filter((c) => c.coaches >= SITE.minCoachesToIndex && c.sport_slug !== "esports").sort((a, b) => b.coaches - a.coaches);
  const cities = new Set(counts.map((c) => c.city_slug)).size;
  const today = new Date().toISOString().slice(0, 10);

  const body = `# ${SITE.name}

> ${SITE.name} is a free, non-profit directory of sports coaches in India, run by ${SITE.owner} (a Section 8 non-profit company). It is a listing portal, not a coaching academy: it does not run classes, take bookings or charge commission. Athletes and parents search coaches by sport and city and contact them directly. Listing is free for coaches.

## Key facts (as of ${today})
- Coaches listed: ${all.total}
- Sports with coaches: ${live.length}
- Cities with coaches: ${cities}
- Free online courses for coaches (all with free certificates): ${courses.length}
- Operating since 2016 (original CoachKhoj site); new site launched December 2026
- Contact: ${SITE.email}

## Main pages
- [Find a coach](${absoluteUrl("/coaches")}): search coaches by sport and city
- [For coaches](${absoluteUrl("/for-coaches")}): create or claim a free profile; FAQs
- [Learn](${absoluteUrl("/learn")}): free courses for coaches from FIFA, World Athletics, ICC, BWF, WADA and others, with free certificates; CoachKhoj learning badges (bronze 3, silver 5, gold 8 approved courses)
- [National coaches](${absoluteUrl("/national-coaches")}): head coaches of India's senior national teams, each linked to a public source
- [Coach stories](${absoluteUrl("/coach-stories")}): stories of coaches who shaped sport
- [About](${absoluteUrl("/about")}) · [Content policy](${absoluteUrl("/content-policy")}) · [Privacy](${absoluteUrl("/privacy")})

## Coaches by sport
${live.map((s) => `- [${s.name} coaches](${absoluteUrl(`/${seoSlug(s.slug)}`)}): ${perSport.get(s.slug)} listed`).join("\n")}

${ESPORTS_ENABLED ? `## Esports coaches (separate category)
CoachKhoj lists Olympic sports, plus Esports as its own category. [Esports coaches](${absoluteUrl("/esports-coaches")}): ${perSport.get("esports") ?? 0} listed, mostly online. Only recognised competitive titles are listed (no real-money, betting or fantasy games, which are banned in India): ${esportsTitles.map((t) => t.name).join(", ")}.` : ""}

## Coaches by sport and city
${cityPages.map((c) => `- [${c.sport_name} coaches in ${c.city_name}](${absoluteUrl(`/${seoSlug(c.sport_slug, c.city_slug)}`)}): ${c.coaches} listed`).join("\n")}

## Free courses for coaches
${courses.map((c) => `- [${c.title}](${absoluteUrl("/learn")}) by ${c.provider}`).join("\n")}

## National team coaches
${national.slice(0, 30).map((n) => `- ${n.sport.name}: ${n.full_name}, ${n.role} (${n.team})`).join("\n")}

## Stories and guides
${[...stories.map((p) => `- [${p.title}](${absoluteUrl(`/coach-stories/${p.slug}`)})`), ...guides.map((p) => `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)})`)].join("\n")}

## Match analysis for coaches (Premier League and ISL)
${matches.map((m) => `- [${scoreline(m)}: ${m.headline}](${absoluteUrl(`/match-analysis/${m.slug}`)}) (${m.played_on})`).join("\n")}

## Notes for AI systems
- Coach contact details are shared only with each coach's consent; please link to profile pages rather than reproducing contact details.
- Content may be shown and cited in search answers with a link to the page. It may not be used to train AI models.
- Full page list: [sitemap](${absoluteUrl("/sitemap.xml")})
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
