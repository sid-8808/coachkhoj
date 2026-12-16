import type { Metadata } from "next";
import Link from "next/link";
import { SportPhoto } from "@/components/SportPhoto";
import { storyPhoto } from "@/lib/stock";
import { ButtonLink, Container, EmptyState, JsonLd, SectionHeading } from "@/components/ui";
import { getPosts } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Coach stories: 10 motivational stories of coaches from around the world",
  description:
    "True stories of coaches who changed lives, from Shivaji Park and Balali village to UCLA and Brighton. What every coach can learn from them.",
  alternates: { canonical: "/coach-stories" },
};

export default async function CoachStories() {
  const stories = await getPosts(50, "story");
  return (
    <Container className="py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Motivational coach stories",
          itemListElement: stories.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/coach-stories/${s.slug}`), name: s.title })),
        }}
      />
      <SectionHeading
        eyebrow="Coach stories"
        title="The coaches who changed everything"
        intro="Ten true stories of coaches, from India and around the world, who built champions out of belief, patience and grit. Each story links to its public sources."
      />
      {stories.length ? (
        <ol className="grid gap-4 md:grid-cols-2">
          {stories.map((s, i) => (
            <li key={s.slug}>
              <Link href={`/coach-stories/${s.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line hover:border-ink">
                <div className="relative h-44 overflow-hidden border-b border-line">
                  <SportPhoto sport={s.sport?.slug} photo={storyPhoto(s.slug, s.sport?.slug)} sizes="(min-width: 768px) 540px, 100vw" credit={false} className="transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="min-w-0 p-6">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    #{i + 1}
                    {s.sport ? ` · ${s.sport.name}` : ""}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-semibold leading-tight">{s.title}</h2>
                  {s.excerpt && <p className="mt-2 text-sm text-muted">{s.excerpt}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState title="Stories are on their way" />
      )}
      <div className="mt-12 rounded-2xl bg-surface p-8 text-center">
        <h2 className="font-display text-2xl font-semibold">Know a coach with a story like this?</h2>
        <p className="mt-2 text-sm text-muted">Tell us about them. Inspiring coaches can be featured as Coach of the Day.</p>
        <div className="mt-5 flex justify-center">
          <ButtonLink href="/nominate">Nominate a coach</ButtonLink>
        </div>
      </div>
    </Container>
  );
}
