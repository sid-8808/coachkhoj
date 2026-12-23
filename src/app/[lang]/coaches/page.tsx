import type { Metadata } from "next";
import Link from "next/link";
import { SearchForm } from "@/components/SearchForm";
import { Breadcrumbs, CoachTile, Container, EmptyState } from "@/components/ui";
import { getCities, getSportCityCounts, getSports, searchCoaches } from "@/lib/data";
import { seoSlug } from "@/lib/site";
import { getT, toLocale } from "@/lib/i18n";

const PAGE_SIZE = 30;

function one(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
}

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/coaches">): Promise<Metadata> {
  const sp = await searchParams;
  const t = getT(toLocale((await params).lang));
  const filtered = Boolean(one(sp.q) || one(sp.sport) || one(sp.city) || one(sp.page) || one(sp.learning));
  return {
    title: t("Search sports coaches"),
    description: t("Search free coach profiles by sport, city and name. Compare experience and fees, and contact coaches directly."),
    alternates: { canonical: "/coaches" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function CoachesPage({ params, searchParams }: PageProps<"/[lang]/coaches">) {
  const sp = await searchParams;
  const lang = toLocale((await params).lang);
  const t = getT(lang);
  const q = one(sp.q);
  const sport = one(sp.sport);
  const city = one(sp.city);
  const learning = one(sp.learning) === "1";
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const [sports, cities, result, counts] = await Promise.all([
    getSports(),
    getCities(),
    searchCoaches({ q, sport, city, learning, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    getSportCityCounts(),
  ]);

  const sportName = sports.find((s) => s.slug === sport)?.name;
  const cityName = cities.find((c) => c.slug === city)?.name;
  const heading = cityName
    ? t("{sport} coaches in {city}", { sport: sportName ? t(sportName) : t("Sports"), city: cityName })
    : t("{sport} coaches", { sport: sportName ? t(sportName) : t("Sports") });
  const pages = Math.ceil(result.total / PAGE_SIZE);

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (sport) params.set("sport", sport);
    if (city) params.set("city", city);
    if (learning) params.set("learning", "1");
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return `/coaches${s ? `?${s}` : ""}`;
  };

  return (
    <Container className="py-10">
      <Breadcrumbs items={[{ name: t("Home"), href: "/" }, { name: t("Coaches") }]} />
      <h1 className="mt-4 font-display text-4xl font-semibold">{q ? t("Results for “{q}”", { q }) : heading}</h1>
      <p className="mt-2 text-muted">
        {result.total === 1 ? t("1 coach found") : t("{n} coaches found", { n: result.total })}
        {sport && city && (
          <>
            {" · "}
            <Link className="underline" href={`/${seoSlug(sport, city)}`}>
              {t("View the {page} page", { page: heading })}
            </Link>
          </>
        )}
      </p>

      <div className="mt-6">
        <SearchForm sports={sports} cities={cities} defaults={{ q, sport, city, learning }} compact lang={lang} />
      </div>

      <div className="mt-8">
        {result.coaches.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {result.coaches.map((c) => (
              <CoachTile key={c.id} coach={c} />
            ))}
          </div>
        ) : (
          <EmptyState title={t("No coaches match yet")}>
            {t("Try another city or sport, or")} <Link className="underline" href="/nominate">{t("nominate a coach you know")}</Link>.
          </EmptyState>
        )}
      </div>

      {pages > 1 && (
        <nav aria-label={t("Pagination")} className="mt-8 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={pageHref(page - 1)} className="rounded-xl border border-line px-4 py-2 text-sm hover:border-ink">
              {t("Previous")}
            </Link>
          )}
          <span className="px-3 text-sm text-muted">
            {t("Page {page} of {pages}", { page, pages })}
          </span>
          {page < pages && (
            <Link href={pageHref(page + 1)} className="rounded-xl border border-line px-4 py-2 text-sm hover:border-ink">
              {t("Next")}
            </Link>
          )}
        </nav>
      )}

      {counts.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-semibold">{t("Popular searches")}</h2>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm">
            {counts.slice(0, 40).map((c) => (
              <li key={`${c.sport_slug}-${c.city_slug}`}>
                <Link href={`/${seoSlug(c.sport_slug, c.city_slug)}`} className="block rounded-full border border-line px-3 py-1.5 hover:border-ink">
                  {t("{sport} coaches in {city}", { sport: t(c.sport_name), city: c.city_name })} <span className="text-muted">({c.coaches})</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
