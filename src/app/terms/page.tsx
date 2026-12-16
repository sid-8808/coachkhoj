import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The terms for using CoachKhoj as an athlete, parent or coach.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <StaticPage title="Terms of use" intro="Last updated: 15 December 2026">
      <p>
        By using {SITE.name} you agree to these terms. {SITE.name} is a free directory operated by {SITE.owner}. It is a
        listing portal only: we do not provide, run, supervise or arrange coaching, we do not employ or act as agent for any
        coach, and we do not take bookings or payments. We are not a party to any coaching arrangement between athletes and
        coaches.
      </p>
      <h2>For coaches</h2>
      <ul>
        <li>Only create a profile for yourself, and keep it accurate.</li>
        <li>Only list certifications and achievements you have genuinely earned.</li>
        <li>Respond to enquiries respectfully. Never use athletes&apos; contact details for anything other than replying.</li>
        <li>We may verify, edit for safety, unpublish or suspend profiles that break these terms.</li>
      </ul>
      <h2>For athletes and parents</h2>
      <ul>
        <li>Check a coach&apos;s credentials yourself and attend a trial before committing.</li>
        <li>Any fees, schedules and safety arrangements are agreed directly between you and the coach.</li>
        <li>A “Verified” badge means we checked identity and certificates. It is not a guarantee of coaching quality.</li>
      </ul>
      <h2>Children&apos;s safety</h2>
      <p>
        Parents or guardians should accompany minors to trial sessions. Report any safety concern to us immediately at{" "}
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
      </p>
      <h2>Content and corrections</h2>
      <p>
        See our <Link href="/content-policy">content policy</Link> for how we handle Coach of the Day stories, corrections and
        removals.
      </p>
      <h2>Liability</h2>
      <p>
        {SITE.name} is provided “as is”. To the extent allowed by law, we are not liable for any arrangement, injury or loss
        arising from coaching found through the site.
      </p>
    </StaticPage>
  );
}
