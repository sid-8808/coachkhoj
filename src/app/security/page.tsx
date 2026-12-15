import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { GRIEVANCE_OFFICER } from "@/lib/consent";

export const metadata: Metadata = {
  title: "Security",
  description: "How CoachKhoj protects coach and athlete data, and how to report a security issue.",
  alternates: { canonical: "/security" },
};

export default function Security() {
  return (
    <StaticPage title="Security" intro="How we protect the data coaches, athletes and parents trust us with.">
      <h2>How data is protected</h2>
      <ul>
        <li><strong>Encrypted connections.</strong> Every page and request uses HTTPS, and browsers are told never to connect without it.</li>
        <li><strong>Access rules inside the database.</strong> Row-level security decides who can read or change each record: a coach can only edit their own profile, only the coach can read their enquiries, and drafts are invisible to everyone else.</li>
        <li><strong>Private details kept separate.</strong> Coaches&apos; email and phone sit in a separate, locked table. They leave it only on the channels the coach chose.</li>
        <li><strong>No passwords to steal.</strong> Coaches sign in with one-time email links.</li>
        <li><strong>Protected fields.</strong> Coaches cannot mark themselves verified or change another person&apos;s profile, even by calling our database directly.</li>
        <li><strong>Spam and abuse limits</strong> on enquiries and forms.</li>
        <li><strong>Audit log.</strong> Every change to a coach profile is logged with who made it and when, and kept for 13 months.</li>
        <li><strong>Data minimisation and retention.</strong> We collect only what each feature needs and delete old enquiries and messages automatically on a schedule (see the <Link href="/privacy">privacy policy</Link>).</li>
        <li><strong>Browser protections.</strong> Security headers limit where the site can load content from and stop it being framed by other sites.</li>
      </ul>

      <h2>If something goes wrong</h2>
      <p>
        If we find a personal data breach, we will tell affected people without delay, in plain language, with what happened
        and what to do, and report it to the Data Protection Board of India as the DPDP Rules require.
      </p>

      <h2>Report a vulnerability</h2>
      <p>
        Found a security issue? Email <a href={`mailto:${GRIEVANCE_OFFICER.email}`}>{GRIEVANCE_OFFICER.email}</a> with the
        details. Please don&apos;t access other people&apos;s data or disrupt the service while testing. We will acknowledge
        your report and keep you updated.
      </p>
    </StaticPage>
  );
}
