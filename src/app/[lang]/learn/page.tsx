import type { Metadata } from "next";
import { Suspense } from "react";
import { LearningBadge } from "@/components/LearningBadge";
import { TIERS } from "@/lib/badges";
import { ButtonLink, Container, JsonLd, SectionHeading } from "@/components/ui";
import { getLearningResources } from "@/lib/data";
import { CourseBrowser, CourseBrowserFallback } from "./CourseBrowser";
import { absoluteUrl } from "@/lib/site";
import Link from "next/link";
import { LearnTabs } from "@/components/LearnTabs";
import { LEAGUES, getMatchAnalyses } from "@/lib/matches";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Free coaching courses with free certificates",
  description:
    "Free online courses for sports coaches, each with a free certificate: coaching kids, concussion, safeguarding, anti-doping, plus cricket, badminton, hockey and rugby.",
  alternates: { canonical: "/learn" },
};

export default async function Learn() {
  const [all, matches] = await Promise.all([getLearningResources(), getMatchAnalyses(undefined, 6)]);
  const latest = matches.find((m) => m.featured) ?? matches[0];
  // Filter offers the site's working languages; cards still list every language a course has.
  const languages = ["English", "Hindi"].filter((l) => all.some((r) => r.languages.includes(l)));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Free coaching courses with free certificates",
          url: absoluteUrl("/learn"),
          itemListElement: all.map((r, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: { "@type": "Course", name: r.title, description: r.description, url: r.url, provider: { "@type": "Organization", name: r.provider }, isAccessibleForFree: true },
          })),
        }}
      />
      <section className="border-b border-line bg-gradient-to-b from-gold-soft/60 to-white">
        <Container className="py-14 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">Learn &amp; grow</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold leading-[1.05] sm:text-6xl">
            Free courses for coaches. Free certificates.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-ink/75">
            Hand-picked online courses from the world&apos;s sports bodies. Every course here is free to take and gives a free certificate.
            We check each link and show when we last did.
          </p>
        </Container>
      </section>

      <Container className="py-10">
        <LearnTabs active="courses" />
        {latest && (
          <Link href={`/match-analysis/${latest.slug}`} className="mb-10 flex flex-col gap-2 rounded-2xl bg-ink p-6 text-white hover:opacity-95 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">Latest match breakdown · {LEAGUES[latest.league]}</p>
              <p className="mt-2 font-display text-2xl font-semibold">
                {latest.home_team} {latest.home_score}–{latest.away_score} {latest.away_team}
              </p>
              <p className="mt-1 text-sm text-white/75">{latest.headline}</p>
            </div>
            <span className="shrink-0 rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-ink">Read the lessons</span>
          </Link>
        )}
        <Suspense fallback={<CourseBrowserFallback all={all} languages={languages} />}>
          <CourseBrowser all={all} languages={languages} />
        </Suspense>

        <section id="badges" className="mt-14 rounded-3xl border border-line p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">CoachKhoj learning badges</p>
          <h2 className="mt-2 font-display text-3xl font-semibold">Finish courses. Earn a badge parents can see.</h2>
          <p className="mt-3 max-w-2xl text-muted">
            Upload the certificate from each course you finish. A CoachKhoj reviewer checks it by hand. Your badge shows on your profile, puts you
            higher in search, and comes with a certificate anyone can check online.
          </p>
          <ul className="mt-6 grid gap-3 md:grid-cols-3">
            {TIERS.map((t) => (
              <li key={t.tier} className="rounded-2xl bg-surface p-4 text-sm">
                <LearningBadge tier={t.tier} />
                <p className="mt-2 text-muted">{t.rule}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ButtonLink href="/dashboard/learning">Track my courses</ButtonLink>
            <span className="text-xs text-muted">Free. The badge recognises continued learning; it is not a coaching qualification.</span>
          </div>
        </section>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-surface p-6">
            <SectionHeading title="Know a good free course?" />
            <p className="-mt-4 text-sm text-muted">
              Send it to us. We add courses that are free to take and give a free certificate, in any language.
            </p>
            <div className="mt-4">
              <ButtonLink href="/contact" variant="outline">
                Suggest a course
              </ButtonLink>
            </div>
          </div>
          <div className="rounded-2xl bg-surface p-6 text-sm text-muted">
            <p className="font-semibold text-ink">Good to know</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Courses are run by the organisations named, not by CoachKhoj. We are not affiliated with them.</li>
              <li>Certificates are issued by those organisations. They are not CoachKhoj qualifications or a licence to coach.</li>
              <li>Most need a free account on the provider&apos;s site. Providers can change their courses; we re-check links regularly.</li>
            </ul>
          </div>
        </div>
      </Container>
    </>
  );
}
