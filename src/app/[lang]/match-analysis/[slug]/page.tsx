import type { Metadata } from "next";
import { marked } from "marked";
import { notFound } from "next/navigation";
import { Breadcrumbs, Container, JsonLd } from "@/components/ui";
import { PitchDiagram } from "@/components/PitchDiagram";
import { MatchVisual } from "@/components/MatchVisual";
import { FullTextDivider } from "@/components/VisualSummary";
import { LEAGUES, getMatchAnalysis, scoreline } from "@/lib/matches";
import { SITE, absoluteUrl } from "@/lib/site";

export const revalidate = 1800;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/match-analysis/[slug]">): Promise<Metadata> {
  const m = await getMatchAnalysis((await params).slug);
  if (!m) return { title: "Not found", robots: { index: false } };
  const title = `${scoreline(m)}: ${m.headline}`;
  return {
    title,
    description: m.summary,
    alternates: { canonical: `/match-analysis/${m.slug}` },
    openGraph: { type: "article", title, description: m.summary, publishedTime: m.published_at ?? undefined },
  };
}

const md = (s: string) => marked.parse(s.replace(/</g, "&lt;"), { async: false }) as string;

const TYPE_LABEL = { goal: "Goal", pen: "Penalty goal", red: "Red card", sub: "Substitution", note: "Key moment" } as const;

export default async function MatchAnalysisPage({ params }: PageProps<"/[lang]/match-analysis/[slug]">) {
  const m = await getMatchAnalysis((await params).slug);
  if (!m) notFound();
  const date = new Date(m.played_on).toLocaleDateString("en-IN", { dateStyle: "long" });

  return (
    <Container className="py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `${scoreline(m)}: ${m.headline}`,
          description: m.summary,
          datePublished: m.published_at ?? undefined,
          dateModified: m.updated_at,
          author: { "@type": "Organization", name: SITE.name },
          publisher: { "@type": "Organization", name: SITE.name, logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png") } },
          mainEntityOfPage: absoluteUrl(`/match-analysis/${m.slug}`),
        }}
      />
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Learn", href: "/learn" }, { name: "Match analysis", href: "/match-analysis" }, { name: `${m.home_team} v ${m.away_team}` }]} />

        <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-semibold">{LEAGUES[m.league]}</span>
          <span className="text-muted">
            {[m.matchday, m.season, date, m.venue].filter(Boolean).join(" · ")}
          </span>
        </div>

        {/* Scoreboard */}
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl bg-ink px-4 py-6 text-white sm:px-8">
          <div className="text-right">
            <p className="font-display text-xl font-semibold sm:text-3xl">{m.home_team}</p>
            {m.home_coach && <p className="mt-1 text-xs text-white/70">Coach: {m.home_coach}</p>}
          </div>
          <p className="font-display text-4xl font-bold text-gold sm:text-6xl">
            {m.home_score}–{m.away_score}
          </p>
          <div>
            <p className="font-display text-xl font-semibold sm:text-3xl">{m.away_team}</p>
            {m.away_coach && <p className="mt-1 text-xs text-white/70">Coach: {m.away_coach}</p>}
          </div>
        </div>

        <h1 className="mt-8 font-display text-4xl font-semibold leading-tight sm:text-5xl">{m.headline}</h1>
        <p className="mt-4 text-lg">{m.summary}</p>
        {m.featured && (
          <>
            <MatchVisual m={m} />
            <FullTextDivider label="Full breakdown" />
          </>
        )}

        {m.timeline.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-2xl font-semibold">How the match unfolded</h2>
            <ol className="mt-4 space-y-2">
              {m.timeline.map((e, i) => (
                <li key={i} className={`flex gap-3 ${e.side === "away" ? "sm:flex-row-reverse sm:text-right" : ""}`}>
                  <span className={`w-14 shrink-0 rounded-lg px-2 py-1 text-center text-sm font-bold ${e.type === "red" ? "bg-brand-red text-white" : e.type === "goal" || e.type === "pen" ? "bg-gold" : "bg-surface"}`}>
                    {e.minute}
                  </span>
                  <span className="text-sm">
                    <span className="font-semibold">{TYPE_LABEL[e.type]}, {e.side === "home" ? m.home_team : m.away_team}:</span> {e.text}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {m.stats.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-2xl font-semibold">The numbers</h2>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left">
                  <th className="py-2 font-semibold">{m.home_team}</th>
                  <th className="py-2 text-center font-normal text-muted">Stat</th>
                  <th className="py-2 text-right font-semibold">{m.away_team}</th>
                </tr>
              </thead>
              <tbody>
                {m.stats.map((s) => (
                  <tr key={s.label} className="border-b border-line">
                    <td className="py-2 font-semibold">{s.home}</td>
                    <td className="py-2 text-center text-muted">{s.label}</td>
                    <td className="py-2 text-right font-semibold">{s.away}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {m.sections.map((s, i) => (
          <section key={i} className="mt-10">
            <h2 className="font-display text-2xl font-semibold">{s.title}</h2>
            <div className="prose-ck mt-3" dangerouslySetInnerHTML={{ __html: md(s.body_md) }} />
            {s.diagram && <PitchDiagram d={s.diagram} home={m.home_team} away={m.away_team} />}
          </section>
        ))}

        {m.takeaways.length > 0 && (
          <section className="mt-10 rounded-2xl border-l-4 border-gold bg-gold-soft p-6">
            <h2 className="font-display text-2xl font-semibold">Lessons for your team</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {m.takeaways.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </section>
        )}

        {m.drill && (
          <section className="mt-10 rounded-2xl border border-line p-6">
            <p className="text-xs font-bold tracking-widest text-muted uppercase">Try this at training</p>
            <h2 className="mt-1 font-display text-2xl font-semibold">{m.drill.name}</h2>
            {m.drill.age && <p className="mt-1 text-sm text-muted">Best for: {m.drill.age}</p>}
            <h3 className="mt-4 font-semibold">Set-up</h3>
            <p className="mt-1">{m.drill.setup}</p>
            <h3 className="mt-4 font-semibold">How it works</h3>
            <p className="mt-1">{m.drill.how}</p>
            {m.drill.coaching_points.length > 0 && (
              <>
                <h3 className="mt-4 font-semibold">What to coach</h3>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {m.drill.coaching_points.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}

        <footer className="mt-12 border-t border-line pt-6 text-xs text-muted">
          <p>
            Analysis and diagrams written and drawn by {SITE.name}. Independent; not affiliated with or endorsed by the Premier League, the Indian Super League or any
            club. Team names are used only to identify the match.
          </p>
          {m.sources.length > 0 && (
            <p className="mt-2">
              Match facts checked against:{" "}
              {m.sources.map((s, i) => (
                <span key={s.url}>
                  {i > 0 && ", "}
                  <a href={s.url} target="_blank" rel="noopener nofollow" className="underline">
                    {s.name}
                  </a>
                </span>
              ))}
              .
            </p>
          )}
        </footer>
      </div>
    </Container>
  );
}
