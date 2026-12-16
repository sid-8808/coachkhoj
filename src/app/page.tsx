import Link from "next/link";
import { SportPhoto } from "@/components/SportPhoto";
import { HERO_PHOTO } from "@/lib/stock";
import { FeaturedCoach } from "@/components/FeaturedCoach";
import { SearchForm } from "@/components/SearchForm";
import { ButtonLink, CoachCard, Container, EmptyState, SectionHeading } from "@/components/ui";
import { getCities, getCoachOfTheDay, getLatestCoaches, getPosts, getSports } from "@/lib/data";
import { seoSlug } from "@/lib/site";

export const revalidate = 900;

export default async function Home() {
  const [sports, cities, featured, latest, posts] = await Promise.all([
    getSports(),
    getCities(),
    getCoachOfTheDay(),
    getLatestCoaches(6),
    getPosts(3, "guide"),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="border-b border-line bg-gradient-to-b from-gold-soft/60 to-white">
        <Container className="grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_380px]">
          <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">Free coach directory · Not an academy · No commission</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold leading-[1.05] sm:text-6xl">
            Find the right sports coach, near you.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-ink/75">
            Search coaches by sport and city, compare their experience and fees, and contact them directly. Free for athletes and
            parents. Free for coaches.
          </p>
          <div className="mt-8 max-w-4xl">
            <SearchForm sports={sports} cities={cities} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            {["cricket", "football", "badminton", "swimming", "tennis", "hockey"].map((s) => {
              const sp = sports.find((x) => x.slug === s);
              return sp ? (
                <Link key={s} href={`/${seoSlug(s)}`} className="rounded-full border border-line bg-white px-3.5 py-1.5 hover:border-ink">
                  {sp.name}
                </Link>
              ) : null;
            })}
          </div>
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
            eyebrow="How CoachKhoj works"
            title="We list coaches. We don't coach."
            intro="CoachKhoj is a free listing portal. Every coach here is independent and runs their own sessions. We simply help you find each other."
          />
          <ol className="grid gap-4 md:grid-cols-3">
            {[
              ["1. Search", "Find coaches by sport and city. Compare experience, certifications, achievements and fees."],
              ["2. Contact the coach", "Send an enquiry or use the contact details the coach chose to share. It goes straight to the coach."],
              ["3. Train with them directly", "Trial, fees, schedule and venue are agreed between you and the coach. CoachKhoj is not involved."],
            ].map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-line p-6">
                <p className="font-semibold">{t}</p>
                <p className="mt-2 text-sm text-muted">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-surface p-6">
              <p className="font-semibold">What we do</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
                <li>List coaches for free, with profiles they control</li>
                <li>Pass your enquiry to the coach</li>
                <li>Recognise great coaches through Coach of the Day</li>
              </ul>
            </div>
            <div className="rounded-2xl bg-surface p-6">
              <p className="font-semibold">What we don&apos;t do</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
                <li>Run coaching programmes, academies or classes</li>
                <li>Employ coaches, take bookings or collect fees</li>
                <li>Take commission or sell coaches&apos; leads</li>
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* Coach of the Day */}
      <section>
        <Container className="py-16">
          <SectionHeading
            eyebrow="Recognition"
            title="Coach of the Day"
            intro="Every day we spotlight a coach who builds athletes, from district grounds to national camps."
          />
          {featured ? (
            <FeaturedCoach coach={featured.coach} date={featured.date} story={featured.story} />
          ) : (
            <EmptyState title="Our first Coach of the Day is coming soon">
              Coaches who publish a profile can be featured. <Link className="underline" href="/nominate">Nominate a coach</Link>.
            </EmptyState>
          )}
        </Container>
      </section>

      {/* Sports */}
      <section className="bg-surface">
        <Container className="py-16">
          <SectionHeading eyebrow="Browse" title="Coaches for every sport" />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {sports.slice(0, 20).map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/${seoSlug(s.slug)}`}
                  className="group block overflow-hidden rounded-2xl border border-line bg-white text-sm font-medium hover:border-ink"
                >
                  <span className="relative block h-24 overflow-hidden bg-surface">
                    <SportPhoto sport={s.slug} sizes="(min-width: 1024px) 220px, 50vw" credit={false} className="transition-transform duration-500 group-hover:scale-105" />
                  </span>
                  <span className="block px-4 py-3">{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm">
            <Link href="/coaches" className="font-semibold underline decoration-gold decoration-2 underline-offset-4">
              See all sports and cities
            </Link>
          </p>
        </Container>
      </section>

      {/* Latest coaches */}
      <section>
        <Container className="py-16">
          <SectionHeading eyebrow="New on CoachKhoj" title="Recently joined coaches" />
          {latest.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {latest.map((c) => (
                <CoachCard key={c.id} coach={c} />
              ))}
            </div>
          ) : (
            <EmptyState title="Coaches are joining now">Are you a coach? Be one of the first on CoachKhoj.</EmptyState>
          )}
        </Container>
      </section>

      {/* How it works */}
      <section className="bg-surface">
        <Container className="grid gap-10 py-16 md:grid-cols-2">
          <div>
            <SectionHeading eyebrow="For athletes & parents" title="How it works" />
            <ol className="space-y-5">
              {[
                ["Search", "Pick a sport and your city to see coaches near you."],
                ["Compare", "Check experience, certifications, achievements and fees."],
                ["Contact", "Send an enquiry. The coach replies to you directly. No fees, ever."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold font-bold">{i + 1}</span>
                  <div>
                    <p className="font-semibold">{t}</p>
                    <p className="text-sm text-muted">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-3xl bg-ink p-8 text-white sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">For coaches</p>
            <h2 className="mt-3 font-display text-3xl font-semibold">Get found by athletes. Free.</h2>
            <p className="mt-3 text-white/75">
              Create your profile in five minutes. You control what is public, enquiries come straight to you, and there is no
              commission.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/login?next=/dashboard">Create free profile</ButtonLink>
              <Link href="/for-coaches" className="rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold hover:border-white">
                Learn more
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Guides */}
      {posts.length > 0 && (
        <section>
          <Container className="py-16">
            <SectionHeading eyebrow="Guides" title="From the CoachKhoj blog" />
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
    </>
  );
}
