import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { SportPhoto } from "@/components/SportPhoto";
import { HERO_PHOTO } from "@/lib/stock";
import { FeaturedCoach } from "@/components/FeaturedCoach";
import { SearchForm } from "@/components/SearchForm";
import { StoryCover } from "@/components/StoryCover";
import { ButtonLink, CoachTile, Container, SectionHeading } from "@/components/ui";
import { getCities, getCoachOfTheDay, getLearningResources, getInstagramPosts, getPosts, getSportCityCounts, getSports, isEsports, searchCoaches } from "@/lib/data";
import { ESPORTS_ENABLED, seoSlug } from "@/lib/site";
import { getT, toLocale } from "@/lib/i18n";

export const revalidate = 900;

export const metadata = { alternates: { canonical: "/" } };

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = toLocale((await params).lang);
  const t = getT(lang);
  const [settings, sports, cities, featured, posts, stories, counts, courses, all, insta] = await Promise.all([
    getSettings(),
    getSports(),
    getCities(),
    getCoachOfTheDay(),
    getPosts(3, "guide"),
    getPosts(3, "story"),
    getSportCityCounts(),
    getLearningResources(),
    searchCoaches({ limit: 1 }),
    getInstagramPosts(),
  ]);

  // Coaches per sport, so the grid only shows sports people can actually find coaches in.
  const perSport = new Map<string, number>();
  for (const r of counts) perSport.set(r.sport_slug, (perSport.get(r.sport_slug) ?? 0) + r.coaches);
  const liveSports = sports.filter((s) => !isEsports(s) && (perSport.get(s.slug) ?? 0) > 0).sort((a, b) => (perSport.get(b.slug) ?? 0) - (perSport.get(a.slug) ?? 0));
  const cityCount = new Set(counts.map((r) => r.city_slug)).size;

  // One coach from each of the ten biggest sports: a varied first look at the directory.
  const spotlight = (await Promise.all(liveSports.slice(0, 10).map((s) => searchCoaches({ sport: s.slug, limit: 1 }))))
    .map((r) => r.coaches[0])
    .filter(Boolean);

  return (
    <>
      {/* Hero */}
      <section className="border-b border-line bg-gradient-to-b from-gold-soft/60 to-white">
        <Container className="grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_380px]">
          <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t(settings.home_eyebrow)}</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold leading-[1.05] sm:text-6xl">
            {t(settings.home_headline)}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-ink/75">
            {t(settings.home_subhead)}
          </p>
          <div className="mt-8 max-w-4xl">
            <SearchForm sports={sports} cities={cities} lang={lang} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            {["cricket", "football", "badminton", "swimming", "tennis", "hockey"].map((s) => {
              const sp = sports.find((x) => x.slug === s);
              return sp ? (
                <Link key={s} href={`/${seoSlug(s)}`} className="rounded-full border border-line bg-white px-3.5 py-1.5 hover:border-ink">
                  {t(sp.name)}
                </Link>
              ) : null;
            })}
          </div>
          <dl className="mt-10 grid max-w-xl grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-4">
            {[
              [all.total, t("coaches listed")],
              [liveSports.length, t("sports")],
              [cityCount, t("cities")],
              [courses.length, t("free courses")],
            ].map(([n, l]) => (
              <div key={l as string}>
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-3xl font-semibold text-ink">{n}</dd>
                <dd className="text-xs uppercase tracking-[0.14em] text-muted">{l}</dd>
              </div>
            ))}
          </dl>
          </div>
          <div className="relative hidden h-[420px] overflow-hidden rounded-3xl border border-line lg:block">
            <SportPhoto photo={HERO_PHOTO} sizes="380px" priority />
          </div>
        </Container>
      </section>

      {/* What CoachKhoj is, and isn't */}
      <section id="how-it-works" className="border-b border-line">
        <Container className="py-14">
          <SectionHeading
            eyebrow={t("How CoachKhoj works")}
            title={t("We list coaches. We don't coach.")}
            intro={t("CoachKhoj is a free listing portal. Every coach here is independent and runs their own sessions. We simply help you find each other.")}
          />
          <ol className="grid gap-4 md:grid-cols-3">
            {[
              ["1. Search", "Find coaches by sport and city. Compare experience, certifications, achievements and fees."],
              ["2. Contact the coach", "Send an enquiry or use the contact details the coach chose to share. It goes straight to the coach."],
              ["3. Train with them directly", "Trial, fees, schedule and venue are agreed between you and the coach. CoachKhoj is not involved."],
            ].map(([h, d]) => (
              <li key={h} className="rounded-2xl border border-line p-6">
                <p className="font-semibold">{t(h)}</p>
                <p className="mt-2 text-sm text-muted">{t(d)}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-surface p-6">
              <p className="font-semibold">{t("What we do")}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
                <li>{t("List coaches for free, with profiles they control")}</li>
                <li>{t("Pass your enquiry to the coach")}</li>
                <li>{t("Recognise great coaches through Coach of the Day")}</li>
              </ul>
            </div>
            <div className="rounded-2xl bg-surface p-6">
              <p className="font-semibold">{t("What we don't do")}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
                <li>{t("Run coaching programmes, academies or classes")}</li>
                <li>{t("Employ coaches, take bookings or collect fees")}</li>
                <li>{t("Take commission or sell coaches' leads")}</li>
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* Coach of the Day: only when there is one */}
      {featured && (
        <section>
          <Container className="py-16">
            <SectionHeading
              eyebrow={t("Recognition")}
              title={t("Coach of the Day")}
              intro={t("Every day we spotlight a coach who builds athletes, from district grounds to national camps.")}
            />
            <FeaturedCoach coach={featured.coach} date={featured.date} story={featured.story} />
          </Container>
        </section>
      )}

      {/* Sports */}
      <section className="bg-surface">
        <Container className="py-16">
          <SectionHeading eyebrow={t("Browse by sport")} title={t("Coaches for every sport")} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {liveSports.slice(0, 15).map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/${seoSlug(s.slug)}`}
                  className="group block overflow-hidden rounded-2xl border border-line bg-white text-sm font-medium hover:border-ink"
                >
                  <span className="relative block h-24 overflow-hidden bg-surface">
                    <SportPhoto sport={s.slug} sizes="(min-width: 1024px) 220px, 50vw" credit={false} className="transition-transform duration-500 group-hover:scale-105" />
                  </span>
                  <span className="flex items-baseline justify-between gap-2 px-4 py-3">
                    <span>{t(s.name)}</span>
                    <span className="text-xs text-muted">{perSport.get(s.slug)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm">
            <Link href="/coaches" className="font-semibold underline decoration-gold decoration-2 underline-offset-4">
              {t("See all sports and cities")}
            </Link>
          </p>
        </Container>
      </section>

      {/* Esports: its own category, beside the Olympic sports */}
      {ESPORTS_ENABLED && (
      <section>
        <Container className="pb-4">
          <Link
            href="/esports-coaches"
            className="group flex flex-col gap-4 rounded-3xl border border-line p-6 hover:border-ink sm:flex-row sm:items-center sm:justify-between sm:p-8"
          >
            <span>
              <span className="block text-xs font-bold uppercase tracking-[0.18em] text-muted">{t("New category")}</span>
              <span className="mt-1 block font-display text-2xl font-semibold text-ink">{t("Esports coaches")}</span>
              <span className="mt-1 block text-sm text-muted">
                {t("Coaches for recognised competitive titles such as BGMI, League of Legends, eFootball and Street Fighter 6. Mostly online.")}{" "}
                {(perSport.get("esports") ?? 0) > 0 ? t("{n} listed.", { n: perSport.get("esports") ?? 0 }) : t("Be among the first to list.")}
              </span>
            </span>
            <span className="shrink-0 text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4">{t("Browse esports coaches")}</span>
          </Link>
        </Container>
      </section>
      )}

      {/* Spotlight across sports */}
      {spotlight.length > 0 && (
        <section>
          <Container className="py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow={t("On CoachKhoj")} title={t("Coaches across India")} intro={t("A coach from each of our biggest sports. Open a profile to see their experience and achievements.")} />
              <Link href="/coaches" className="mb-8 text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4">
                {t("Browse all {n} coaches", { n: all.total })}
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {spotlight.map((c) => (
                <li key={c.id}>
                  <CoachTile coach={c} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* For coaches + Learn */}
      <section className="bg-surface">
        <Container className="grid gap-5 py-16 lg:grid-cols-2">
          <div className="rounded-3xl bg-ink p-8 text-white sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">{t("For coaches")}</p>
            <h2 className="mt-3 font-display text-3xl font-semibold">{t("Get found by athletes. Free.")}</h2>
            <p className="mt-3 text-white/75">
              {t("Create your profile in five minutes. You decide what is public, enquiries come straight to you, and there is no commission. Ever.")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/login?next=/dashboard">{t("Create free profile")}</ButtonLink>
              <Link href="/for-coaches" className="rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold hover:border-white">
                {t("Why coaches join")}
              </Link>
            </div>
          </div>
          <div className="rounded-3xl border border-line bg-white p-8 sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{t("Learn and grow")}</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-ink">{t("{n} free courses. Free certificates.", { n: courses.length })}</h2>
            <p className="mt-3 text-muted">
              {t("Hand-picked courses from FIFA, World Athletics, the ICC, BWF, WADA and more. Finish three and earn a CoachKhoj learning badge on your profile.")}
            </p>
            <div className="mt-6">
              <Link href="/learn" className="inline-block rounded-xl border border-ink px-5 py-3 text-sm font-semibold text-ink hover:bg-ink hover:text-white">
                {t("Browse free courses")}
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Coach stories */}
      {stories.length > 0 && (
        <section>
          <Container className="py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow={t("Coach stories")} title={t("The coaches who changed everything")} />
              <Link href="/coach-stories" className="mb-8 text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4">
                {t("All stories")}
              </Link>
            </div>
            <ul className="grid gap-5 md:grid-cols-3">
              {stories.map((p) => (
                <li key={p.slug}>
                  <Link href={`/coach-stories/${p.slug}`} className="group block overflow-hidden rounded-2xl border border-line hover:border-ink">
                    <span className="relative block aspect-[16/10] overflow-hidden bg-surface">
                      <StoryCover post={p} sizes="(min-width: 768px) 33vw, 100vw" inLink />
                    </span>
                    <span className="block p-5">
                      <span className="block font-display text-xl font-semibold leading-snug text-ink">{p.title}</span>
                      {p.excerpt && <span className="mt-2 block text-sm text-muted">{p.excerpt}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* Guides */}
      {posts.length > 0 && (
        <section>
          <Container className="py-16">
            <SectionHeading eyebrow={t("Guides")} title={t("Guides for coaches and parents")} />
            <div className="grid gap-4 md:grid-cols-3">
              {posts.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="rounded-2xl border border-line p-6 hover:border-ink">
                  <h3 className="font-display text-xl font-semibold">{p.title}</h3>
                  {p.excerpt && <p className="mt-2 text-sm text-muted">{p.excerpt}</p>}
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
      {insta.length > 0 && (
        <section className="border-t border-line py-14">
          <Container>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <SectionHeading eyebrow={t("On Instagram")} title={t("Latest from @coachkhoj")} />
              <a href="https://www.instagram.com/coachkhoj/" target="_blank" rel="noopener" className="mb-8 rounded-xl border border-ink px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-white">
                {t("Follow @coachkhoj")}
              </a>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {insta.map((p) => (
                <li key={p.id} className="last:hidden sm:last:block">
                  <a href={p.url} target="_blank" rel="noopener" className="group block overflow-hidden rounded-2xl border border-line">
                    <span className="relative block aspect-square bg-surface">
                      {/* eslint-disable-next-line @next/next/no-img-element -- Instagram's image links are signed and change hourly */}
                      <img src={p.image ?? ""} alt={p.caption ? p.caption.slice(0, 120) : t("Instagram post")} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition group-hover:scale-105" />
                      {p.type === "VIDEO" && <span className="absolute right-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-xs font-semibold text-white">▶ {t("Video")}</span>}
                    </span>
                    {p.caption && <span className="line-clamp-2 block p-3 text-xs text-muted">{p.caption}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
