import type { Metadata } from "next";
import Link from "next/link";
import { SportPhoto } from "@/components/SportPhoto";
import { notFound, permanentRedirect } from "next/navigation";
import { Breadcrumbs, ButtonLink, CoachTile, Container, EmptyState, JsonLd } from "@/components/ui";
import { getCities, getEsportsCoaches, getEsportsTitles, getSportCityCounts, getSports, isEsports, searchCoaches } from "@/lib/data";
import { EsportsDirectory } from "./EsportsDirectory";
import { ESPORTS_TIPS } from "@/lib/esports-tips";
import { ESPORTS_ENABLED, SITE, absoluteUrl, formatFee, seoSlug } from "@/lib/site";
import { photoUrl, sportPhoto } from "@/lib/stock";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

const PATTERN = /^([a-z0-9-]+?)-coaches(?:-in-([a-z0-9-]+))?$/;

async function resolve(slug: string) {
  const m = PATTERN.exec(slug);
  if (!m) return null;
  const [sports, cities] = await Promise.all([getSports(), getCities()]);
  const sport = sports.find((s) => s.slug === m[1]);
  const city = m[2] ? cities.find((c) => c.slug === m[2]) : undefined;
  if (!sport || (m[2] && !city)) return null;
  return { sport, city, sports, cities };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[seo]">): Promise<Metadata> {
  const { seo } = await params;
  const r = await resolve(seo);
  if (!r) return {};
  const where = r.city ? ` in ${r.city.name}` : "";
  const { total } = await searchCoaches({ sport: r.sport.slug, city: r.city?.slug, limit: 1 });
  if (isEsports(r.sport) && !ESPORTS_ENABLED) return { robots: { index: false } };
  const title = isEsports(r.sport) ? "Esports coaches in India" : `${r.sport.name} coaches${where}`;
  return {
    title: `${title}: compare experience and fees`,
    description: `Find ${total > 0 ? `${total} ` : ""}${r.sport.name.toLowerCase()} coaches${where}. Compare experience, certifications and fees, and contact coaches directly for free on ${SITE.name}.`,
    alternates: { canonical: `/${seo}` },
    robots: total >= SITE.minCoachesToIndex ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      url: absoluteUrl(`/${seo}`),
      siteName: SITE.name,
      type: "website",
      images: (() => {
        const ph = sportPhoto(r.sport.slug);
        return ph ? [{ url: photoUrl(ph, 1200), width: 1200, alt: ph.alt }] : ["/opengraph-image"];
      })(),
    },
  };
}

export default async function SeoLanding({ params }: PageProps<"/[lang]/[seo]">) {
  const { seo } = await params;
  const r = await resolve(seo);
  if (!r) notFound();
  const { sport, city, sports } = r;
  const esports = isEsports(sport);
  if (esports && !ESPORTS_ENABLED) notFound();
  // Esports coaching is mostly online, so there are no city pages for it.
  if (esports && city) permanentRedirect(`/${seoSlug(sport.slug)}`);
  const [titles, esportsCoaches] = esports ? await Promise.all([getEsportsTitles(), getEsportsCoaches()]) : [[], []];

  const [{ coaches, total }, counts] = await Promise.all([
    searchCoaches({ sport: sport.slug, city: city?.slug, limit: 60 }),
    getSportCityCounts(),
  ]);

  const title = esports ? "Esports coaches in India" : `${sport.name} coaches${city ? ` in ${city.name}` : ""}`;
  const fees = coaches.flatMap((c) => [c.fee_min, c.fee_max]).filter((n): n is number => n != null);
  const feeRange = fees.length ? formatFee(Math.min(...fees), Math.max(...fees), "month") : null;
  const verified = coaches.filter((c) => c.verified).length;

  const otherCities = counts.filter((c) => c.sport_slug === sport.slug && c.city_slug !== city?.slug).slice(0, 24);
  const otherSports = city
    ? counts.filter((c) => c.city_slug === city.slug && c.sport_slug !== sport.slug).slice(0, 24)
    : [];

  const faqs = esports
    ? [
        {
          q: "Which games do esports coaches on CoachKhoj teach?",
          a: `Recognised competitive titles only: ${titles.filter((t) => t.slug !== "pubg-mobile").map((t) => t.name).join(", ")}. These are the Asian Games medal titles, BGMI, and the PC titles India fields national teams in at the Esports Nations Cup. We don't list coaches for betting, fantasy or other real-money games, which are banned in India.`,
        },
        {
          q: "Is esports a recognised sport in India?",
          a: "Yes. The Promotion and Regulation of Online Gaming Act, 2025 recognises e-sports registered under the National Sports Governance Act, 2025 as a legitimate competitive sport, under the Ministry of Youth Affairs and Sports.",
        },
        {
          q: "How do I check an esports coach?",
          a: "Ask for their team history and tournament results, and watch a review session before paying. Coaching usually happens online. For players under 18, a parent should take part in every conversation and session.",
        },
        {
          q: `Does ${SITE.name} run esports coaching?`,
          a: `No. ${SITE.name} is a free listing portal. Coaches are independent; you agree sessions and fees directly with them.`,
        },
      ]
    : [
    {
      q: `How do I find a good ${sport.name.toLowerCase()} coach${city ? ` in ${city.name}` : ""}?`,
      a: `Compare coaches by experience, certifications and achievements, then book a trial session before you commit. ${SITE.name} lists ${total} ${sport.name.toLowerCase()} coach${total === 1 ? "" : "es"}${city ? ` in ${city.name}` : ""}.`,
    },
    {
      q: `How much does ${sport.name.toLowerCase()} coaching cost${city ? ` in ${city.name}` : ""}?`,
      a: feeRange
        ? `Fees listed by coaches here range roughly ${feeRange}. Private sessions usually cost more than group batches.`
        : `Fees depend on the coach, group size and level. Ask the coach for their current fees in your enquiry.`,
    },
    {
      q: `Does ${SITE.name} run coaching classes?`,
      a: `No. ${SITE.name} is a free listing portal, not a coaching academy. The coaches listed are independent; you agree trials, fees and schedules directly with them.`,
    },
    {
      q: `Is it free to contact a coach on ${SITE.name}?`,
      a: `Yes. ${SITE.name} is a non-profit directory. Sending an enquiry is free and coaches pay no commission.`,
    },
  ];

  if (esports) {
    const games = titles.filter((t) => t.slug !== "pubg-mobile");
    const verifiedCount = esportsCoaches.filter((c) => c.verified).length;
    return (
      <>
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
                { "@type": "ListItem", position: 2, name: title, item: absoluteUrl(`/${seo}`) },
              ],
            },
            {
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: title,
              numberOfItems: esportsCoaches.length,
              itemListElement: esportsCoaches.slice(0, 30).map((c, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: absoluteUrl(`/coach/${c.slug}`),
                name: c.full_name,
              })),
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            },
          ]}
        />
        <section className="relative overflow-hidden bg-ink text-white">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_85%_10%,rgba(245,184,0,0.28),transparent_60%),radial-gradient(40%_60%_at_0%_100%,rgba(245,184,0,0.12),transparent_60%)]" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "40px 40px" }}
          />
          <Container className="relative py-12 sm:py-16">
            <nav aria-label="Breadcrumb" className="text-sm text-white/60">
              <Link href="/" className="hover:text-white">
                Home
              </Link>{" "}
              / <span className="text-white/90">Esports coaches</span>
            </nav>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-gold">New category · Esports</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-[1.05] sm:text-6xl">
              Find your esports coach.
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-white/75">
              Pick your game, compare rank, specialty and fees, and message the coach directly. Free, with no commission. India&apos;s
              recognised competitive titles only.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <a href="#coaches" className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">
                Find a coach
              </a>
              <Link href="/login?next=/dashboard" className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold hover:border-white">
                I&apos;m a coach: list me free
              </Link>
              <a href="#parents" className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold hover:border-white">
                For parents
              </a>
            </div>
            <dl className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-white/15 pt-6">
              <div>
                <dt className="text-xs text-white/60">Coaches</dt>
                <dd className="font-display text-3xl font-semibold">{esportsCoaches.length}</dd>
              </div>
              <div>
                <dt className="text-xs text-white/60">Games</dt>
                <dd className="font-display text-3xl font-semibold">{games.length}</dd>
              </div>
              <div>
                <dt className="text-xs text-white/60">Verified</dt>
                <dd className="font-display text-3xl font-semibold">{verifiedCount}</dd>
              </div>
            </dl>
          </Container>
        </section>

        <Container className="py-10">
          <EsportsDirectory coaches={esportsCoaches} titles={games} />

          <section id="learn-the-game" className="mt-14 scroll-mt-24">
            <h2 className="font-display text-2xl font-semibold">What to focus on while learning each game</h2>
            <p className="mt-1 max-w-3xl text-sm text-muted">
              Five fundamentals per game, the things good coaches work on first. Pick your game.
            </p>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {games
                .filter((g) => ESPORTS_TIPS[g.slug])
                .map((g, i) => (
                  <details key={g.slug} open={i === 0} className="group rounded-2xl border border-line bg-white p-5 open:border-ink">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                      <span>{g.name}</span>
                      <span aria-hidden className="text-muted transition group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <ol className="mt-4 grid gap-3 text-sm">
                      {ESPORTS_TIPS[g.slug].map(([h, d], n) => (
                        <li key={h} className="grid grid-cols-[1.75rem_1fr] gap-2">
                          <span className="grid h-6 w-6 place-items-center rounded-full bg-gold text-xs font-bold text-ink">{n + 1}</span>
                          <span>
                            <span className="font-semibold">{h}.</span> <span className="text-ink/80">{d}</span>
                          </span>
                        </li>
                      ))}
                    </ol>
                  </details>
                ))}
            </div>
          </section>

          <section id="parents" className="mt-14 grid scroll-mt-24 gap-4 rounded-2xl bg-gold-soft p-6 md:grid-cols-[auto_1fr] md:items-center">
            <p className="text-3xl" aria-hidden="true">
              🛡️
            </p>
            <div>
              <h2 className="font-display text-xl font-semibold">For parents of young players</h2>
              <p className="mt-1 text-sm text-ink/80">
                Most esports coaching is online. For players under 18, a parent should join every call and session, and never share
                account passwords. CoachKhoj lists coaches; it doesn&apos;t run sessions or take payments. We don&apos;t list real-money,
                betting or fantasy games.
              </p>
            </div>
          </section>

          <section className="mt-14 grid gap-10 md:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-semibold">Questions players and parents ask</h2>
              <dl className="mt-4 space-y-5">
                {faqs.map((f) => (
                  <div key={f.q}>
                    <dt className="font-semibold">{f.q}</dt>
                    <dd className="mt-1 text-sm text-muted">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="space-y-8">
              <LinkCloud
                title="Olympic sports coaches"
                links={sports.filter((s) => !isEsports(s)).slice(0, 20).map((s) => [`/${seoSlug(s.slug)}`, s.name])}
              />
            </div>
          </section>
        </Container>
      </>
    );
  }

  return (
    <Container className="py-10">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: `${sport.name} coaches`, item: absoluteUrl(`/${seoSlug(sport.slug)}`) },
              ...(city ? [{ "@type": "ListItem", position: 3, name: title, item: absoluteUrl(`/${seo}`) }] : []),
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: title,
            numberOfItems: total,
            itemListElement: coaches.slice(0, 30).map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: absoluteUrl(`/coach/${c.slug}`),
              name: c.full_name,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]}
      />
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          { name: `${sport.name} coaches`, href: city ? `/${seoSlug(sport.slug)}` : undefined },
          ...(city ? [{ name: city.name }] : []),
        ]}
      />
      <div className="mt-4 grid items-center gap-6 md:grid-cols-[1fr_300px]">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{title}</h1>
        <div className="relative hidden h-40 overflow-hidden rounded-2xl border border-line md:block">
          <SportPhoto sport={sport.slug} sizes="300px" priority />
        </div>
      </div>
      <p className="mt-3 max-w-3xl text-muted">
        {total > 0
          ? `${total} ${sport.name.toLowerCase()} coach${total === 1 ? "" : "es"}${city ? ` in ${city.name}` : ""}${verified ? `, ${verified} verified` : ""}${feeRange ? `. Listed fees: ${feeRange}` : ""}. Coaches who have claimed their profile can be contacted for free.`
          : `We don't have ${sport.name.toLowerCase()} coaches listed${city ? ` in ${city.name}` : ""} yet.`}
      </p>


      <div className="mt-8">
        {coaches.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {coaches.map((c) => (
              <CoachTile key={c.id} coach={c} />
            ))}
          </div>
        ) : (
          <EmptyState title={`Be the first ${sport.name.toLowerCase()} coach here`}>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <ButtonLink href="/login?next=/dashboard">Create a free coach profile</ButtonLink>
              <ButtonLink href="/nominate" variant="outline">
                Nominate a coach
              </ButtonLink>
            </div>
          </EmptyState>
        )}
      </div>

      <section className="mt-14 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-semibold">Questions parents ask</h2>
          <dl className="mt-4 space-y-5">
            {faqs.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-1 text-sm text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="space-y-8">
          {!esports && otherCities.length > 0 && (
            <LinkCloud
              title={`${sport.name} coaches in other cities`}
              links={otherCities.map((c) => [`/${seoSlug(c.sport_slug, c.city_slug)}`, c.city_name])}
            />
          )}
          {city && otherSports.length > 0 && (
            <LinkCloud
              title={`Other sports in ${city.name}`}
              links={otherSports.map((c) => [`/${seoSlug(c.sport_slug, c.city_slug)}`, c.sport_name])}
            />
          )}
          {!city && (
            <LinkCloud
              title="Other sports"
              links={sports.filter((s) => s.slug !== sport.slug && !isEsports(s)).slice(0, 20).map((s) => [`/${seoSlug(s.slug)}`, s.name])}
            />
          )}
        </div>
      </section>
    </Container>
  );
}

function LinkCloud({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2 text-sm">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="block rounded-full border border-line px-3 py-1.5 hover:border-ink">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
