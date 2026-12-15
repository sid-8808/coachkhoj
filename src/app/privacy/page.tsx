import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How CoachKhoj collects, uses and protects personal data.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <StaticPage title="Privacy policy" intro="Last updated: 15 December 2026">
      <p>
        {SITE.name} is operated by {SITE.owner} (“we”). This policy explains what personal data we process and why, in line
        with India&apos;s Digital Personal Data Protection Act, 2023 and other applicable laws.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Coaches:</strong> the email you sign in with, and the profile details you choose to add (name, photo, sport, city, experience, certifications, achievements, fees, links and optional contact details).</li>
        <li><strong>Enquiries:</strong> the name, email, optional phone, athlete age and message you send to a coach.</li>
        <li><strong>Forms:</strong> nominations, contact messages and correction or removal requests.</li>
        <li><strong>Usage:</strong> anonymous, cookie-free page analytics to understand which pages are useful.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To show a coach&apos;s profile publicly, only after the coach publishes it.</li>
        <li>To deliver your enquiry to the coach you chose. We do not sell or share enquiries with anyone else.</li>
        <li>To prevent spam and abuse.</li>
      </ul>
      <h2>Your rights</h2>
      <p>
        You can see, correct or delete your coach profile at any time from your dashboard. You can ask us to access, correct or
        erase any personal data we hold about you, or to remove a page that mentions you, using our{" "}
        <Link href="/content-policy">correction and removal form</Link>.
      </p>
      <h2>Where data is stored</h2>
      <p>Data is stored with our database provider, Supabase, and the site is served by Vercel. Both use industry-standard security.</p>
      <h2>Grievance officer</h2>
      <p>
        For any privacy concern, write to our grievance officer at <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We
        respond within the time required by law.
      </p>
    </StaticPage>
  );
}
