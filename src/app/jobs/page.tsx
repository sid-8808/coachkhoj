import type { Metadata } from "next";
import Link from "next/link";
import { Container, SectionHeading } from "@/components/ui";
import { getGovVacancies, getOpenJobs } from "@/lib/data";
import { SITE } from "@/lib/site";
import { VacancyCards } from "./GovVacancies";
import { JobsBrowser } from "./JobsBrowser";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Sports coaching jobs in India",
  description: `Government, school and academy coaching jobs in one place. Apply free with your ${SITE.name} profile. No fees, ever.`,
  alternates: { canonical: "/jobs" },
};

export default async function Jobs() {
  const [jobs, vacancies] = await Promise.all([getOpenJobs(), getGovVacancies()]);
  // Today in India, so "days left" matches the notification dates.
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const gov = vacancies.filter((v) => v.kind === "government");
  const schoolListings = vacancies.filter((v) => v.kind === "school");
  const schoolJobs = jobs.filter((j) => j.org_type === "school");
  const otherJobs = jobs.filter((j) => j.org_type !== "school");

  const sections = [
    ["#government", `Government (${gov.length})`],
    ["#schools", `Schools (${schoolListings.length + schoolJobs.length})`],
    ["#organisations", `Academies & clubs (${otherJobs.length})`],
  ];

  return (
    <Container className="py-12">
      <SectionHeading
        as="h1"
        eyebrow="Coaching jobs"
        title="Find coaching work"
        intro={`Government vacancies, school jobs and openings at academies and clubs that ${SITE.name} has verified. Applying is always free: no genuine employer asks a coach for a fee.`}
      />
      <div className="-mt-2 flex flex-wrap gap-2">
        <Link href="/login?next=/dashboard" className="rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">
          Create your coach profile to apply
        </Link>
        <Link href="/org/new" className="rounded-xl border border-ink px-4 py-2.5 text-sm font-semibold hover:bg-ink hover:text-white">
          Hiring? Post a job free
        </Link>
      </div>
      <nav aria-label="Job sections" className="mt-6 flex flex-wrap gap-2 text-sm">
        {sections.map(([h, l]) => (
          <a key={h} href={h} className="rounded-full border border-line px-3 py-1.5 hover:border-ink">
            {l}
          </a>
        ))}
      </nav>

      <section id="government" className="mt-10 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">Government coaching vacancies</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Recruitments by government bodies, sports departments and public universities. Apply on the official website; each one disappears after
          its last date.
        </p>
        <div className="mt-5">
          {gov.length ? <VacancyCards items={gov} today={today} /> : <Empty>No open government vacancies right now. We check every week.</Empty>}
        </div>
        <p className="mt-3 text-xs text-muted">Always check eligibility, fees and dates in the official notification before applying.</p>
      </section>

      <section id="schools" className="mt-14 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">School coaching jobs</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Openings at schools: listed from the school&apos;s own careers page, or posted by schools verified on {SITE.name}.
        </p>
        <div className="mt-5 space-y-4">
          {schoolListings.length > 0 && <VacancyCards items={schoolListings} today={today} />}
          {schoolJobs.length > 0 && <JobsBrowser jobs={schoolJobs} compact />}
          {schoolListings.length + schoolJobs.length === 0 && <Empty>No school coaching jobs right now. We check every week.</Empty>}
        </div>
      </section>

      <section id="organisations" className="mt-14 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">Academies, clubs and other organisations</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted">Posted by organisations {SITE.name} has verified. Apply with your coach profile.</p>
        <div className="mt-5">
          <JobsBrowser jobs={otherJobs} />
        </div>
      </section>
    </Container>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">{children}</p>;
}
