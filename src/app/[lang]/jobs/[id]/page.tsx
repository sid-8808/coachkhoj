import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, Container, VerifiedBadge } from "@/components/ui";
import { getPublicJob } from "@/lib/data";
import { employmentLabel, orgTypeLabel } from "@/lib/orgs";
import { SITE } from "@/lib/site";
import { JobDetailsGate } from "./JobDetailsGate";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[lang]/jobs/[id]">): Promise<Metadata> {
  const { id } = await params;
  const j = await getPublicJob(id);
  if (!j) return { robots: { index: false } };
  return {
    title: `${j.title} at ${j.org.name}`,
    description: `${employmentLabel(j.employment)} coaching job${j.city ? ` in ${j.city}` : ""} at ${j.org.name}. Details and applying are free for coaches on ${SITE.name}.`,
    alternates: { canonical: `/jobs/${j.id}` },
  };
}

export default async function JobPage({ params }: PageProps<"/[lang]/jobs/[id]">) {
  const { id } = await params;
  const j = await getPublicJob(id);
  if (!j) notFound();
  return (
    <Container className="max-w-4xl py-10">
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Coaching jobs", href: "/jobs" }, { name: j.title }]} />
      <article className="mt-6">
        <h1 className="font-display text-4xl font-semibold leading-tight">{j.title}</h1>
        <Link href={`/org/${j.org.slug}`} className="mt-4 flex items-center gap-3 hover:underline">
          <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl bg-surface font-semibold text-muted">
            {j.org.logo_url ? <Image src={j.org.logo_url} alt="" width={48} height={48} className="h-12 w-12 object-cover" /> : j.org.name[0]}
          </span>
          <span>
            <span className="flex items-center gap-2 font-semibold">
              {j.org.name} <VerifiedBadge small />
            </span>
            <span className="text-sm text-muted">{orgTypeLabel(j.org.org_type)}</span>
          </span>
        </Link>
        <dl className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-line p-4 text-sm sm:grid-cols-3">
          {[
            ["Type", employmentLabel(j.employment)],
            ["Sport", j.sport ?? "Any"],
            ["Where", [j.area, j.city].filter(Boolean).join(", ") || "Not stated"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-muted">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-muted">
          Posted {new Date(j.created_at).toLocaleDateString("en-IN")} · open until {new Date(j.expires_at).toLocaleDateString("en-IN")}.
        </p>
        <div className="mt-8">
          <JobDetailsGate jobId={j.id} orgName={j.org.name} />
        </div>
        <p className="mt-8 rounded-2xl bg-gold-soft p-4 text-xs">
          <strong>Stay safe:</strong> no genuine employer asks you to pay a registration, training or security fee. If anyone does,{" "}
          <Link href="/contact" className="underline">tell us</Link> and we&apos;ll remove the post.
        </p>
      </article>
    </Container>
  );
}
