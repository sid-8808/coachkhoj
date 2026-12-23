import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container, SectionHeading } from "@/components/ui";
import { getVerifiedOrgs } from "@/lib/data";
import { orgTypeLabel } from "@/lib/orgs";
import { SITE } from "@/lib/site";

export const revalidate = 600;
export const metadata: Metadata = {
  title: "Academies, schools and clubs",
  description: `Verified sports academies, schools and clubs on ${SITE.name}: see their coaches and open coaching jobs.`,
  alternates: { canonical: "/organisations" },
};

export default async function Organisations() {
  const orgs = await getVerifiedOrgs();
  return (
    <Container className="py-12">
      <SectionHeading
        as="h1"
        eyebrow="Organisations"
        title="Academies, schools and clubs"
        intro={`Every organisation here is checked by ${SITE.name} before its page goes live. See who coaches there and which coaching jobs are open.`}
      />
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/org/new" className="rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">
          Create your organisation&apos;s page, free
        </Link>
        <Link href="/jobs" className="rounded-xl border border-ink px-4 py-2.5 text-sm font-semibold hover:bg-ink hover:text-white">
          See coaching jobs
        </Link>
      </div>

      {orgs.length ? (
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {orgs.map((o) => (
            <li key={o.slug}>
              <Link href={`/org/${o.slug}`} className="flex h-full items-center gap-4 rounded-2xl border border-line p-4 hover:border-ink">
                <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface font-display text-xl font-semibold text-muted">
                  {o.logo_url ? <Image src={o.logo_url} alt="" width={56} height={56} className="h-14 w-14 object-cover" /> : o.name[0]}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{o.name}</span>
                  <span className="block text-xs text-muted">
                    {orgTypeLabel(o.org_type)}
                    {o.city ? ` · ${o.city}` : ""}
                  </span>
                  <span className="mt-1 block text-xs">
                    {o.coaches} coach{o.coaches === 1 ? "" : "es"} · {o.open_jobs} open job{o.open_jobs === 1 ? "" : "s"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-line p-10 text-center">
          <p className="font-display text-xl font-semibold">No organisations yet</p>
          <p className="mt-2 text-sm text-muted">Run an academy, school or club? Create your free page, list your coaches and post jobs.</p>
        </div>
      )}
    </Container>
  );
}
