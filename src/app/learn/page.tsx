import type { Metadata } from "next";
import Link from "next/link";
import { LearningBadge } from "@/components/LearningBadge";
import { SportPhoto } from "@/components/SportPhoto";
import { TIERS } from "@/lib/badges";
import { ButtonLink, Container, EmptyState, JsonLd, SectionHeading } from "@/components/ui";
import { getLearningResources, type LearningResource, type LearningTopic } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Free coaching courses with free certificates",
  description:
    "Free online courses for sports coaches, each with a free certificate: coaching kids, concussion, safeguarding, anti-doping, plus cricket, badminton, hockey and rugby.",
  alternates: { canonical: "/learn" },
};

const TOPICS: { key: LearningTopic | "all"; label: string; intro?: string }[] = [
  { key: "all", label: "All courses" },
  { key: "general", label: "Coaching skills", intro: "How to plan sessions and coach young athletes well." },
  { key: "safety", label: "Safety & welfare", intro: "Concussion, safeguarding children and anti-doping. Every coach should have these." },
  { key: "sport", label: "Sport-specific", intro: "Entry courses from international federations." },
];

const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function CourseCard({ r }: { r: LearningResource }) {
  return (
    <li className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
      {r.sport && (
        <div className="relative h-28 border-b border-line">
          <SportPhoto sport={r.sport.slug} sizes="(min-width: 1024px) 360px, 100vw" credit={false} />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {r.sport ? r.sport.name : TOPICS.find((t) => t.key === r.topic)?.label}
        </p>
        <h3 className="mt-1 font-display text-xl font-semibold leading-tight">{r.title}</h3>
        <p className="mt-1 text-xs text-muted">{r.provider}</p>
        <p className="mt-3 text-sm text-ink/80">{r.description}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5 text-xs">
          <li className="rounded-full border border-ink px-2 py-0.5 font-semibold">{r.certificate}</li>
          {r.duration && <li className="rounded-full bg-surface px-2 py-0.5">{r.duration}</li>}
          <li className="rounded-full bg-surface px-2 py-0.5">{r.languages.join(", ")}</li>
          {r.audience_note && <li className="rounded-full bg-surface px-2 py-0.5">{r.audience_note}</li>}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <span className="text-[11px] text-muted">Link checked {fmtDate(r.last_checked)}</span>
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink hover:brightness-95"
          >
            Go to course ↗
          </a>
        </div>
      </div>
    </li>
  );
}

export default async function Learn({ searchParams }: PageProps<"/learn">) {
  const sp = await searchParams;
  const topic = (typeof sp.topic === "string" ? sp.topic : "all") as LearningTopic | "all";
  const lang = typeof sp.lang === "string" ? sp.lang : "";
  const all = await getLearningResources();
  // Filter offers the site's working languages; cards still list every language a course has.
  const languages = ["English", "Hindi"].filter((l) => all.some((r) => r.languages.includes(l)));
  const list = all.filter((r) => (topic === "all" || r.topic === topic) && (!lang || r.languages.includes(lang)));
  const href = (t: string, l: string) => {
    const q = new URLSearchParams();
    if (t !== "all") q.set("topic", t);
    if (l) q.set("lang", l);
    const s = q.toString();
    return s ? `/learn?${s}` : "/learn";
  };
  const current = TOPICS.find((t) => t.key === topic);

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
        <nav aria-label="Course topics" className="flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <Link
              key={t.key}
              href={href(t.key, lang)}
              aria-current={t.key === topic ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${t.key === topic ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Language:</span>
          {["", ...languages].map((l) => (
            <Link
              key={l || "any"}
              href={href(topic, l)}
              aria-current={l === lang ? "page" : undefined}
              className={`rounded-full px-3 py-1 ${l === lang ? "bg-surface font-semibold text-ink underline" : "text-muted hover:text-ink"}`}
            >
              {l || "Any"}
            </Link>
          ))}
        </div>

        {current?.intro && <p className="mt-6 text-muted">{current.intro}</p>}

        <div className="mt-6">
          {list.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((r) => (
                <CourseCard key={r.id} r={r} />
              ))}
            </ul>
          ) : (
            <EmptyState title="No courses match yet">
              Try another topic or language.{lang === "Hindi" ? " Free Hindi courses with certificates are rare; tell us if you find one." : ""}
            </EmptyState>
          )}
        </div>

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
