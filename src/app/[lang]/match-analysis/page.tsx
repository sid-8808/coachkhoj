import type { Metadata } from "next";
import Link from "next/link";
import { Container, EmptyState, SectionHeading } from "@/components/ui";
import { LearnTabs } from "@/components/LearnTabs";
import { LEAGUES, getMatchAnalyses, type League } from "@/lib/matches";
import { LOCALE_TAGS, getT, toLocale } from "@/lib/i18n";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Match analysis for coaches: Premier League and ISL",
  description: "Simple tactical breakdowns of the latest Premier League and Indian Super League matches, with lessons and a drill for Indian coaches.",
  alternates: { canonical: "/match-analysis" },
};

const FILTERS: { key: "" | League; label: string }[] = [
  { key: "", label: "All matches" },
  { key: "epl", label: "Premier League" },
  { key: "isl", label: "Indian Super League" },
];

export default async function MatchAnalysisIndex({ params, searchParams }: PageProps<"/[lang]/match-analysis">) {
  const sp = await searchParams;
  const lang = toLocale((await params).lang);
  const t = getT(lang);
  const f = FILTERS.find((x) => x.key && x.key === sp.league)?.key || undefined;
  const matches = await getMatchAnalyses(f);
  const featured = matches.filter((m) => m.featured);
  const others = matches.filter((m) => !m.featured);

  const card = (m: (typeof matches)[number], big: boolean) => (
    <Link key={m.slug} href={`/match-analysis/${m.slug}`} className={`block rounded-2xl border border-line hover:border-ink ${big ? "p-6" : "p-5"}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-semibold">{t(LEAGUES[m.league])}</span>
        {m.matchday && <span className="text-muted">{m.matchday}</span>}
        <span className="text-muted">{new Date(m.played_on).toLocaleDateString(LOCALE_TAGS[lang], { dateStyle: "medium" })}</span>
      </div>
      <p className={`mt-3 font-display font-semibold ${big ? "text-3xl" : "text-2xl"}`}>
        {m.home_team} <span className="whitespace-nowrap rounded-lg bg-ink px-2 text-white">{m.home_score} – {m.away_score}</span> {m.away_team}
      </p>
      <h2 className={`mt-2 font-semibold ${big ? "text-lg" : ""}`}>{m.headline}</h2>
      <p className="mt-1 text-sm text-muted">{m.summary}</p>
      {big && <p className="mt-3 text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4">{t("Read the full breakdown")}</p>}
    </Link>
  );

  return (
    <Container className="py-12">
      <LearnTabs active="matches" lang={lang} />
      <SectionHeading
        as="h1"
        eyebrow={t("Match analysis")}
        title={t("What coaches can learn from the latest matches")}
        intro={t("Simple breakdowns of Premier League and Indian Super League games: what happened, why it worked, and a drill you can run with your team.")}
      />
      <nav aria-label={t("Filter by league")} className="-mt-4 mb-8 flex flex-wrap gap-2">
        {FILTERS.map((x) => (
          <Link
            key={x.key}
            href={x.key ? `/match-analysis?league=${x.key}` : "/match-analysis"}
            aria-current={(f ?? "") === x.key ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${(f ?? "") === x.key ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
          >
            {t(x.label)}
          </Link>
        ))}
      </nav>
      {lang !== "en" && <p className="-mt-4 mb-6 rounded-xl bg-surface px-4 py-3 text-sm text-muted">{t("Match analyses are in English for now.")}</p>}
      {matches.length ? (
        <>
          {featured.length > 0 && (
            <section aria-label={t("Featured breakdowns")} className="grid gap-4 md:grid-cols-2">
              {featured.map((m) => card(m, true))}
            </section>
          )}
          {others.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-4 font-display text-2xl font-semibold">{t("Other results, in short")}</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{others.map((m) => card(m, false))}</div>
            </section>
          )}
        </>
      ) : (
        <EmptyState title={t("Match analyses are on their way")} />
      )}
      <p className="mt-10 text-xs text-muted">
        {t("Independent analysis written by CoachKhoj for coaches. Not affiliated with or endorsed by the Premier League, the Indian Super League or any club. Match facts come from public sources listed on each page.")}
      </p>
    </Container>
  );
}
