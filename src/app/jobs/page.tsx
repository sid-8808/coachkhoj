import type { Metadata } from "next";
import Link from "next/link";
import { Container, SectionHeading } from "@/components/ui";
import { getOpenJobs } from "@/lib/data";
import { SITE } from "@/lib/site";
import { JobsBrowser } from "./JobsBrowser";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Sports coaching jobs in India",
  description: `Coaching jobs at verified academies, schools and clubs. Apply free with your ${SITE.name} profile. No fees, ever.`,
  alternates: { canonical: "/jobs" },
};

export default async function Jobs() {
  const jobs = await getOpenJobs();
  return (
    <Container className="py-12">
      <SectionHeading
        as="h1"
        eyebrow="Coaching jobs"
        title="Find coaching work"
        intro={`Openings at academies, schools, clubs and societies that ${SITE.name} has verified. Apply free with your coach profile. No organisation may ask you for a fee.`}
      />
      <div className="-mt-2 mb-8 flex flex-wrap gap-2">
        <Link href="/login?next=/dashboard" className="rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">
          Create your coach profile to apply
        </Link>
        <Link href="/org/new" className="rounded-xl border border-ink px-4 py-2.5 text-sm font-semibold hover:bg-ink hover:text-white">
          Hiring? Post a job free
        </Link>
      </div>
      <JobsBrowser jobs={jobs} />
    </Container>
  );
}
