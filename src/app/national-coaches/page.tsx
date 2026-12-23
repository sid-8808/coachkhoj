import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container, EmptyState, JsonLd } from "@/components/ui";
import { getNationalCoaches } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";
import { ImageRightsNotice } from "@/components/ImageRightsNotice";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "India national team coaches by sport",
  description:
    "Who coaches India's national teams: cricket, football, hockey, badminton, athletics, boxing, wrestling, archery, squash and table tennis.",
  alternates: { canonical: "/national-coaches" },
};

export default async function NationalCoaches() {
  const coaches = await getNationalCoaches();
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
            item: {
              "@type": "Person",
              name: c.full_name,
              jobTitle: `${c.role}, India ${c.sport.name} (${c.team})`,
            },
          })),
        }}
      />
      <header className="max-w-3xl border-b border-line pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          National coaches
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink md:text-5xl">
          Who coaches India&rsquo;s national teams
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          The head coaches of India&rsquo;s senior national teams, sport by
          sport. Coaching roles change often, so each entry links to the public
          report it comes from.
        </p>
        {asOf && (
          <p className="mt-4 text-xs text-muted">
            Last checked{" "}
            {new Date(asOf).toLocaleDateString("en-IN", { dateStyle: "long" })}
          </p>
        )}
      </header>

      {coaches.length ? (
        <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {coaches.map((c) => (
            <li key={c.id} className="group">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-line bg-surface">
                {c.photo_url ? (
                  <Image
                    src={c.photo_url}
                    alt={c.full_name}
                    fill
                    sizes="(min-width:1280px) 220px, (min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div
                    className="grid h-full w-full place-items-center"
                    aria-hidden="true"
                  >
                    <span className="font-display text-4xl font-semibold tracking-tight text-muted/60">
                      {initials(c.full_name)}
                    </span>
                  </div>
                )}
              </div>
              {c.photo_url && c.photo_credit && (
                <p className="mt-1 truncate text-[11px] text-muted">
                  {c.photo_credit_url ? (
                    <a
                      href={c.photo_credit_url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="hover:underline"
                    >
                      {c.photo_credit}
                    </a>
                  ) : (
                    c.photo_credit
                  )}
                </p>
              )}
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                {c.sport.name}
              </p>
              <p className="mt-1 font-semibold leading-snug text-ink">
                {c.full_name}
              </p>
              <p className="mt-0.5 text-sm leading-snug text-muted">{c.role}</p>
              <p className="text-xs text-muted">{c.team}</p>
              <div className="mt-2 flex flex-wrap gap-x-3 text-xs">
                {c.source_url && (
                  <a
                    href={c.source_url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-block py-1.5 text-muted underline-offset-2 hover:underline"
                  >
                    Source
                  </a>
                )}
                <Link
                  href={`/contact?national=${encodeURIComponent(c.full_name)}`}
                  className="inline-block py-1.5 text-muted underline-offset-2 hover:text-ink hover:underline"
                >
                  Are you this coach?
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="List coming soon" />
      )}

      <div className="mt-14 rounded-2xl bg-surface p-8">
        <h2 className="font-display text-2xl font-semibold">
          Are you a national coach?
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          We only show your name, sport and team. No contact details are
          published. To send us your photo, correct an entry, or ask us
          anything, use the &ldquo;Are you this coach?&rdquo; link next to your
          name, or{" "}
          <Link
            href="/contact?national="
            className="font-semibold text-ink underline"
          >
            contact us
          </Link>
          .
        </p>
      </div>
      <ImageRightsNotice className="mt-6" />
    </Container>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}
