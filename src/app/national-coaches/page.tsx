import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SportGlyph } from "@/components/SportArt";
import { SportPhoto } from "@/components/SportPhoto";
import { HERO_PHOTO } from "@/lib/stock";
import { Container, EmptyState, JsonLd, SectionHeading } from "@/components/ui";
import { getNationalCoaches, type NationalCoach } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "India national team coaches by sport",
  description: "Who coaches India's national teams: cricket, football, hockey, badminton, athletics, boxing, wrestling, archery, squash and table tennis.",
  alternates: { canonical: "/national-coaches" },
};

export default async function NationalCoaches() {
  const coaches = await getNationalCoaches();
  const bySport = new Map<string, { name: string; list: NationalCoach[] }>();
  for (const c of coaches) {
    const g = bySport.get(c.sport.slug) ?? { name: c.sport.name, list: [] };
    g.list.push(c);
    bySport.set(c.sport.slug, g);
  }
  const asOf = coaches.reduce((d, c) => (c.as_of > d ? c.as_of : d), "");

  return (
    <Container className="py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "India national team coaches",
          url: absoluteUrl("/national-coaches"),
          itemListElement: coaches.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: { "@type": "Person", name: c.full_name, jobTitle: `${c.role}, India ${c.sport.name} (${c.team})` },
          })),
        }}
      />
      <div className="grid items-center gap-8 md:grid-cols-[1fr_280px]">
      <SectionHeading
        eyebrow="National coaches"
        title="Who coaches India's national teams"
        intro="The head coaches of India's senior national teams, sport by sport. Coaching roles change often, so each entry links to the public report it comes from."
      />
        <div className="relative hidden h-48 overflow-hidden rounded-2xl border border-line md:block">
          <SportPhoto photo={{ ...HERO_PHOTO }} sizes="280px" />
        </div>
      </div>
      {asOf && (
        <p className="-mt-4 mb-8 text-xs text-muted">
          Last checked {new Date(asOf).toLocaleDateString("en-IN", { dateStyle: "long" })}.
        </p>
      )}

      {bySport.size ? (
        <div className="space-y-10">
          {[...bySport.entries()].map(([slug, g]) => (
            <section key={slug} aria-labelledby={`sport-${slug}`}>
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-xl border border-line">
                  <SportPhoto sport={slug} sizes="112px" credit={false} />
                </div>
                <h2 id={`sport-${slug}`} className="font-display text-2xl font-semibold">{g.name}</h2>
              </div>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {g.list.map((c) => (
                  <li key={c.id} className="flex items-center gap-4 rounded-2xl border border-line p-5">
                    {c.photo_url ? (
                      <Image src={c.photo_url} alt={c.full_name} width={64} height={64} className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
                    ) : (
                      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-line bg-surface" aria-hidden="true">
                        <SportGlyph sport={c.sport.slug} size={40} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{c.full_name}</p>
                      <p className="text-sm text-muted">
                        {c.role} · {c.team}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-x-3 text-xs">
                        {c.source_url && (
                          <a href={c.source_url} target="_blank" rel="noopener noreferrer nofollow" className="text-muted underline">
                            Source
                          </a>
                        )}
                        <Link href={`/contact?national=${encodeURIComponent(c.full_name)}`} className="font-semibold text-ink underline">
                          Are you this coach?
                        </Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState title="List coming soon" />
      )}

      <div className="mt-14 rounded-2xl bg-surface p-8">
        <h2 className="font-display text-2xl font-semibold">Are you a national coach?</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          We only show your name, sport and team. No contact details are published. To send us your photo, correct an entry, or ask us anything, use the
          {" "}
          &ldquo;Are you this coach?&rdquo; link next to your name, or{" "}
          <Link href="/contact?national=" className="font-semibold text-ink underline">
            contact us
          </Link>
          .
        </p>
      </div>
    </Container>
  );
}
