import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, Container, JsonLd, VerifiedBadge } from "@/components/ui";
import { getPublicOrg } from "@/lib/data";
import { employmentLabel, orgTypeLabel, payLabel } from "@/lib/orgs";
import { SITE, absoluteUrl } from "@/lib/site";

export const revalidate = 600;

export async function generateMetadata({ params }: PageProps<"/org/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const o = await getPublicOrg(slug);
  if (!o) return {};
  const where = o.city ? ` in ${o.city.name}` : "";
  return {
    title: `${o.name}: coaches and coaching jobs`,
    description: `${o.name}, ${orgTypeLabel(o.org_type).toLowerCase()}${where}. ${o.coaches.length} coach${o.coaches.length === 1 ? "" : "es"} and ${o.jobs.length} open coaching job${o.jobs.length === 1 ? "" : "s"} on ${SITE.name}.`,
    alternates: { canonical: `/org/${o.slug}` },
  };
}

export default async function OrgPage({ params }: PageProps<"/org/[slug]">) {
  const { slug } = await params;
  const o = await getPublicOrg(slug);
  if (!o) notFound();
  const place = [o.area, o.city?.name, o.city?.state].filter(Boolean).join(", ");

  return (
    <Container className="py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": o.org_type === "school" ? "School" : "SportsOrganization",
          name: o.name,
          url: absoluteUrl(`/org/${o.slug}`),
          ...(o.website_url ? { sameAs: [o.website_url] } : {}),
          ...(o.logo_url ? { logo: o.logo_url } : {}),
          ...(o.about ? { description: o.about.slice(0, 300) } : {}),
          ...(o.founded_year ? { foundingDate: String(o.founded_year) } : {}),
          ...(o.city ? { address: { "@type": "PostalAddress", addressLocality: o.city.name, addressRegion: o.city.state, addressCountry: "IN" } } : {}),
        }}
      />
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Organisations", href: "/organisations" }, { name: o.name }]} />

      <header className="mt-6 overflow-hidden rounded-3xl border border-line">
        <div className="relative h-28 bg-ink sm:h-36">
          <div className="absolute inset-0 bg-[radial-gradient(70%_120%_at_90%_0%,rgba(245,184,0,0.35),transparent_60%)]" />
        </div>
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-wrap items-end gap-4">
            <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl border-4 border-white bg-surface font-display text-3xl font-semibold text-muted shadow-sm">
              {o.logo_url ? <Image src={o.logo_url} alt={`${o.name} logo`} width={96} height={96} className="h-24 w-24 object-cover" /> : o.name[0]}
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-semibold sm:text-4xl">{o.name}</h1>
                <VerifiedBadge small />
              </div>
              <p className="mt-1 text-sm text-muted">
                {orgTypeLabel(o.org_type)}
                {place ? ` · ${place}` : ""}
                {o.founded_year ? ` · Since ${o.founded_year}` : ""}
              </p>
            </div>
            {o.website_url && (
              <a href={o.website_url} target="_blank" rel="nofollow noopener" className="rounded-xl border border-ink px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-white">
                Website
              </a>
            )}
          </div>
          {o.sports.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-1.5 text-sm">
              {o.sports.map((s) => (
                <li key={s.slug} className="rounded-full border border-line px-3 py-1">
                  {s.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          {o.about && (
            <section>
              <h2 className="font-display text-2xl font-semibold">About</h2>
              <p className="mt-3 whitespace-pre-line text-ink/85">{o.about}</p>
            </section>
          )}

          <section>
            <h2 className="font-display text-2xl font-semibold">Coaches ({o.coaches.length})</h2>
            {o.coaches.length ? (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {o.coaches.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/coach/${c.slug}`} className="flex h-full flex-col items-center rounded-2xl border border-line p-4 text-center hover:border-ink">
                      <span className="relative block h-16 w-16 overflow-hidden rounded-full bg-surface">
                        {c.photo_url ? (
                          <Image src={c.photo_url} alt="" fill sizes="64px" className="object-cover" />
                        ) : (
                          <span className="grid h-full place-items-center font-semibold text-muted">{c.full_name[0]}</span>
                        )}
                      </span>
                      <span className="mt-2 font-semibold leading-tight">{c.full_name}</span>
                      <span className="mt-0.5 text-xs text-muted">{[c.role, c.sport].filter(Boolean).join(" · ")}</span>
                      {c.verified && (
                        <span className="mt-2">
                          <VerifiedBadge small />
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">No coaches have confirmed yet.</p>
            )}
            <p className="mt-3 text-xs text-muted">Each coach listed here has confirmed they coach at {o.name}, and {o.name} has confirmed it too.</p>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-3xl border border-line bg-surface p-5">
            <h2 className="font-display text-xl font-semibold">Open coaching jobs</h2>
            {o.jobs.length ? (
              <ul className="mt-3 space-y-2">
                {o.jobs.map((j) => (
                  <li key={j.id}>
                    <Link href={`/jobs/${j.id}`} className="block rounded-2xl border border-line bg-white p-4 hover:border-ink">
                      <p className="font-semibold">{j.title}</p>
                      <p className="mt-1 text-xs text-muted">
                        {employmentLabel(j.employment)} · {payLabel(j.pay_min, j.pay_max, j.pay_unit)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">No openings right now.</p>
            )}
            <Link href="/jobs" className="mt-4 block text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4">
              All coaching jobs
            </Link>
          </section>
          <p className="px-1 text-xs text-muted">
            {SITE.name} checked that the person who created this page represents {o.name}. {SITE.name} doesn&apos;t employ coaches or
            take any fee. Report a problem: <Link href="/content-policy" className="underline">request a correction</Link>.
          </p>
        </aside>
      </div>
    </Container>
  );
}
