import type { Metadata } from "next";
import Link from "next/link";
import { marked } from "marked";
import { FeaturedCoach } from "@/components/FeaturedCoach";
import { NominationForm } from "@/components/PublicForms";
import { Avatar, Container, EmptyState, SectionHeading } from "@/components/ui";
import { getCoachOfTheDay, getRecentFeatures } from "@/lib/data";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Coach of the Day",
  description: "Every day, CoachKhoj recognises a coach who builds athletes. Read today's story and nominate a coach you admire.",
  alternates: { canonical: "/coach-of-the-day" },
};

export default async function CoachOfTheDayPage() {
  const [today, recent] = await Promise.all([getCoachOfTheDay(), getRecentFeatures(7)]);
  const storyHtml = today?.story ? await marked.parse(today.story.replace(/</g, "&lt;"), { async: true }) : null;

  return (
    <Container className="py-12">
      <SectionHeading as="h1"
        eyebrow="Recognition"
        title="Coach of the Day"
        intro="The people who build athletes rarely get the spotlight. Every day we feature one coach, from a different sport where we can."
      />

      {today ? (
        <>
          <FeaturedCoach coach={today.coach} date={today.date} />
          {storyHtml && (
            <article className="prose-ck mt-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: storyHtml }} />
          )}
        </>
      ) : (
        <EmptyState title="The first Coach of the Day is coming soon">
          Coaches who publish a free profile can be featured. Know someone? Nominate them below.
        </EmptyState>
      )}

      {recent.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-semibold">Recently featured</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map(({ date, coach }) => (
              <li key={date}>
                <Link href={`/coach/${coach.slug}`} className="flex items-center gap-3 rounded-2xl border border-line p-4 hover:border-ink">
                  <Avatar name={coach.full_name} src={coach.photo_url} size={52} />
                  <div className="min-w-0">
                    <p className="text-xs text-muted">{new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                    <p className="truncate font-semibold">{coach.full_name}</p>
                    <p className="truncate text-sm text-muted">{coach.sport?.name}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="nominate" className="mt-16 grid gap-10 rounded-3xl border border-line bg-surface p-6 sm:p-10 md:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl font-semibold">Nominate a coach</h2>
          <p className="mt-3 text-muted">
            Know a coach who deserves recognition? Tell us. We invite them to create a free profile, and only coaches who publish
            their own profile and opt in are ever featured.
          </p>
          <ol className="mt-6 space-y-3 text-sm">
            {["You nominate a coach", "We invite them to CoachKhoj", "They publish their profile", "They can be featured as Coach of the Day"].map((s, i) => (
              <li key={s} className="flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gold text-xs font-bold">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
        </div>
        <NominationForm />
      </section>
    </Container>
  );
}
