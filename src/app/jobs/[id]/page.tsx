import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, Container, JsonLd, VerifiedBadge } from "@/components/ui";
import { getPublicJob } from "@/lib/data";
import { employmentLabel, orgTypeLabel, payLabel } from "@/lib/orgs";
import { SITE, absoluteUrl } from "@/lib/site";
import { ApplyBox } from "./ApplyBox";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/jobs/[id]">): Promise<Metadata> {
  const { id } = await params;
  const j = await getPublicJob(id);
  if (!j) return { robots: { index: false } };
  return {
    title: `${j.title} at ${j.org.name}`,
    description: `${employmentLabel(j.employment)} coaching job${j.city ? ` in ${j.city}` : ""} at ${j.org.name}. ${payLabel(j.pay_min, j.pay_max, j.pay_unit)}. Apply free on ${SITE.name}.`,
    alternates: { canonical: `/jobs/${j.id}` },
  };
}

const SCHEMA_TYPE: Record<string, string> = { full_time: "FULL_TIME", part_time: "PART_TIME", contract: "CONTRACTOR", one_off: "TEMPORARY" };

export default async function JobPage({ params }: PageProps<"/jobs/[id]">) {
  const { id } = await params;
  const j = await getPublicJob(id);
  if (!j) notFound();
  return (
    <Container className="max-w-4xl py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "JobPosting",
          title: j.title,
          description: j.description,
          datePosted: j.created_at,
          validThrough: j.expires_at,
          employmentType: SCHEMA_TYPE[j.employment] ?? "OTHER",
          hiringOrganization: { "@type": "Organization", name: j.org.name, sameAs: absoluteUrl(`/org/${j.org.slug}`), ...(j.org.logo_url ? { logo: j.org.logo_url } : {}) },
          jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: j.city ?? j.area ?? "India", addressCountry: "IN" } },
          ...(j.pay_min != null || j.pay_max != null
            ? {
                baseSalary: {
                  "@type": "MonetaryAmount",
                  currency: "INR",
                  value: { "@type": "QuantitativeValue", minValue: j.pay_min ?? j.pay_max, maxValue: j.pay_max ?? j.pay_min, unitText: { month: "MONTH", hour: "HOUR", session: "DAY", event: "DAY" }[j.pay_unit] ?? "MONTH" },
                },
              }
            : {}),
        }}
      />
      <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Coaching jobs", href: "/jobs" }, { name: j.title }]} />
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <article>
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
          <dl className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-line p-4 text-sm sm:grid-cols-4">
            {[
              ["Type", employmentLabel(j.employment)],
              ["Pay", payLabel(j.pay_min, j.pay_max, j.pay_unit)],
              ["Sport", j.sport ?? "Any"],
              ["Where", [j.area, j.city].filter(Boolean).join(", ") || "Not stated"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 whitespace-pre-line text-ink/85">{j.description}</div>
          <p className="mt-6 text-xs text-muted">
            Posted {new Date(j.created_at).toLocaleDateString("en-IN")} · open until {new Date(j.expires_at).toLocaleDateString("en-IN")}.
          </p>
        </article>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <ApplyBox jobId={j.id} orgName={j.org.name} />
          <p className="mt-4 rounded-2xl bg-gold-soft p-4 text-xs">
            <strong>Stay safe:</strong> no genuine employer asks you to pay a registration, training or security fee. If anyone does,{" "}
            <Link href="/contact" className="underline">tell us</Link> and we&apos;ll remove the post.
          </p>
        </aside>
      </div>
    </Container>
  );
}
