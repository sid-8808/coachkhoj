import type { Metadata } from "next";
import Link from "next/link";
import { SportPhoto } from "@/components/SportPhoto";
import { notFound, permanentRedirect } from "next/navigation";
import { Breadcrumbs, ButtonLink, CoachTile, Container, EmptyState, JsonLd } from "@/components/ui";
import { getCities, getEsportsTitles, getSportCityCounts, getSports, isEsports, searchCoaches } from "@/lib/data";
import { SITE, absoluteUrl, formatFee, seoSlug } from "@/lib/site";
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

export async function generateMetadata({ params }: PageProps<"/[seo]">): Promise<Metadata> {
  const { seo } = await params;
  const r = await resolve(seo);
  if (!r) return {};
  const where = r.city ? ` in ${r.city.name}` : "";
  const { total } = await searchCoaches({ sport: r.sport.slug, city: r.city?.slug, limit: 1 });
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

export default async function SeoLanding({ params }: PageProps<"/[seo]">) {
  const { seo } = await params;
  const r = await resolve(seo);
  if (!r) notFound();
  const { sport, city, sports } = r;
  const esports = isEsports(sport);
  // Esports coaching is mostly online, so there are no city pages for it.
  if (esports && city) permanentRedirect(`/${seoSlug(sport.slug)}`);
  const titles = esports ? await getEsportsTitles() : [];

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

      {esports && (
        <div className="mt-6 grid gap-4 rounded-2xl border border-line p-5 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Recognised titles</p>
            <ul className="mt-3 flex flex-wrap gap-2 text-sm">
              {titles
                .filter((t) => t.slug !== "pubg-mobile")
                .map((t) => (
                  <li key={t.slug} className="rounded-full border border-line px-3 py-1">
                    {t.name}
                  </li>
                ))}
            </ul>
          </div>
          <div className="rounded-xl bg-surface p-4 text-sm">
            <p className="font-semibold">For parents of young players</p>
            <p className="mt-1 text-muted">
              Most esports coaching is online. For players under 18, a parent should join every call and session, and never share
              account passwords. We don&apos;t list real-money, betting or fantasy games.
            </p>
          </div>
        </div>
      )}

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
