import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { GRIEVANCE_OFFICER, NOTICE_VERSION } from "@/lib/consent";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What personal data CoachKhoj collects, why, how long we keep it, who we share it with, and your rights under India's DPDP Act.",
  alternates: { canonical: "/privacy" },
};

const DATA: [string, string, string, string][] = [
  ["Coach sign-in", "Email address, or mobile number if you sign in by SMS", "To sign you in and send enquiry alerts", "Until you delete your account"],
  ["Parent / athlete account", "Coaches you save, and a link from enquiries you send while signed in to your account", "To show your saved coaches and enquiries, and to let only real enquirers review coaches", "Until you delete your account; enquiries as above"],
  ["Messages to coaches who haven\u2019t joined yet", "Your name, email, phone and message, sent from a profile its coach hasn\u2019t claimed", "To pass your message on if the coach claims their profile", "90 days, then deleted if the coach hasn\u2019t claimed"],
  ["Profile view counts", "A daily count of views per coach profile. Nothing about who viewed it", "To show coaches how often their profile is seen", "About 13 months"],
  ["Organisation pages", "Organisation details you publish; plus the representative\u2019s name, role, official email, phone and proof document (never public)", "To verify the organisation and show its page", "Until the page is deleted; rejected applications after 12 months"],
  ["Job applications", "The coach profile, message and contact details a coach chooses to share with an organisation", "So the organisation can contact the coach about that job", "12 months"],
  ["Reviews you write", "Star rating, review text and the display name you choose (shown publicly once approved)", "To help other families choose a coach", "Until you or we delete the review, or you delete your account"],
  ["Coach contacts you view", "Which coaches\u2019 phone or email you opened, and when", "To stop bots copying coach contacts (a daily limit per account)", "30 days, then deleted"],
  ["Sign-in with Google, Apple or Facebook", "Your name and email address from that account (nothing else, and we never post for you)", "To sign you in", "Until you delete your account"],
  [
    "Coach profile",
    "Name, photo, sport, city, area, experience, certifications, achievements, fees, languages, links",
    "To show your public profile, only after you press Publish",
    "Until you unpublish or delete it",
  ],
  [
    "Coach contact details",
    "Contact email and phone",
    "To alert you about enquiries; shared with others only on the channels you choose",
    "Until you change or delete them",
  ],
  [
    "Course certificates (coaches who choose to earn a learning badge)",
    "The course certificate file you upload, the course and completion date, and our review decision. Files are private: only you and CoachKhoj reviewers can open them",
    "To check the course was completed and award the learning badge shown on your profile and certificate",
    "Until you withdraw it or delete your account. Your badge level and approved course names stay on your public profile while it is published",
  ],
  [
    "Migrated coach profiles",
    "Name, photo, sport, city, experience, achievements, employment and qualifications the coach listed on the original CoachKhoj (2016–2026). Never date of birth or contact details",
    "To keep coaches' existing listings available on the new site",
    "Until the coach claims, corrects or asks us to remove it",
  ],
  [
    "Enquiries (athletes and parents)",
    "Name, email, optional phone, optional age band of the athlete, message",
    "To deliver your enquiry to the coach you chose",
    "24 months, then deleted",
  ],
  ["Nominations", "Your optional email; the nominated coach's name, sport, city and a public link", "To invite the coach to CoachKhoj", "12 months, then deleted"],
  ["Contact form", "Name, email, message", "To reply to you", "12 months, then deleted"],
  ["Correction and removal requests", "Name, email, page link, reason", "To act on your request and show we did", "24 months after closing"],
  ["Consent records", "What you agreed to or withdrew, and when", "To prove consent, as the law requires", "While your account exists, then 12 months"],
  ["Security logs", "Who changed a coach profile, what changed, when", "To investigate misuse and breaches", "13 months, then deleted"],
];

export default function Privacy() {
  return (
    <StaticPage title="Privacy policy" intro={`Version ${NOTICE_VERSION}. Written in plain language under India's Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025.`}>
      <h2>1. Who we are</h2>
      <p>
        {SITE.name} is a free, non-profit directory of sports coaches run by <strong>{SITE.owner}</strong>. For the personal data
        described here, we are the <strong>Data Fiduciary</strong>: we decide why and how it is processed.
      </p>

      <h2>2. What we collect, why, and for how long</h2>
      <p>We collect only what each feature needs. We do not sell personal data, show ads, or build profiles of visitors.</p>
      <div className="not-prose -mx-1 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink">
              <th className="px-2 py-2">Who / what</th>
              <th className="px-2 py-2">Personal data</th>
              <th className="px-2 py-2">Purpose</th>
              <th className="px-2 py-2">Kept for</th>
            </tr>
          </thead>
          <tbody>
            {DATA.map((r) => (
              <tr key={r[0]} className="border-b border-line align-top">
                {r.map((c, i) => (
                  <td key={i} className={`px-2 py-2 ${i === 0 ? "font-semibold" : ""}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4">
        <strong>Legal basis:</strong> your consent, which you give by ticking a box before we collect the data. Removal requests
        and security logs are processed to meet legal obligations and keep the service safe.
      </p>

      <h2>3. Coaches&apos; consent and contact sharing</h2>
      <ul>
        <li>When you create a profile, you confirm you are 18 or older and agree to this policy. Nothing is public until you press Publish.</li>
        <li>Your email and phone are <strong>private by default</strong>. For each one you choose: don&apos;t share, share only with people who send you an enquiry, or show publicly on your profile.</li>
        <li>Coach of the Day is a separate opt-in.</li>
        <li>
          Coaches who listed themselves on the original CoachKhoj have been carried over with the same details, minus date of
          birth and contact details. Their profiles say so clearly, cannot receive enquiries until claimed, and are never
          featured as Coach of the Day. Any such coach can claim, correct or remove their profile at any time.
        </li>
        <li>Each choice, and each change, is recorded with the date and the version of this notice. You can see your record in your dashboard.</li>
      </ul>

      <h2>4. Children</h2>
      <ul>
        <li>Coach accounts are for adults (18+) only.</li>
        <li>Enquiries must be sent by an adult. If the athlete is under 18, a parent or guardian sends the enquiry and confirms this.</li>
        <li>We ask only for an optional age band (under 12, 12–17, 18+), never a child&apos;s name, date of birth or photo.</li>
        <li>We do not track, behaviourally monitor or target advertising at children.</li>
      </ul>

      <h2>5. Who we share data with</h2>
      <ul>
        <li><strong>The coach you contact</strong> receives your enquiry.</li>
        <li><strong>The public</strong> sees a coach&apos;s published profile, and any contact detail the coach chose to show publicly.</li>
        <li>
          <strong>Service providers</strong> who process data for us under contract: Supabase (database, sign-in and photo
          storage, hosted in Seoul, South Korea), Vercel (website hosting) and, if enabled, Resend (email delivery). Data may be
          stored or processed outside India, which the DPDP Act permits except to countries the Government restricts.
        </li>
        <li>Government authorities, only where the law requires it.</li>
      </ul>

      <h2>6. Cookies and analytics</h2>
      <p>
        Essential cookies keep coaches signed in and are always on. On your first visit we ask whether you accept all cookies
        or essential only. If you accept, we count visits anonymously (Vercel Analytics, aggregated, no advertising and no
        cross-site tracking). If you choose essential only, no statistics are collected. You can change your choice any time
        with &ldquo;Cookie settings&rdquo; at the bottom of every page.
      </p>

      <h2>7. Your rights</h2>
      <ul>
        <li><strong>Access:</strong> coaches can download all their data from the dashboard. Anyone else can ask us.</li>
        <li><strong>Correction and updating:</strong> edit your profile at any time, or ask us to fix anything we hold.</li>
        <li><strong>Erasure:</strong> delete your account from the dashboard, or ask us to erase your data or remove a page.</li>
        <li><strong>Withdraw consent:</strong> as easily as you gave it, from the dashboard or by writing to us. Withdrawal does not affect processing done before it.</li>
        <li><strong>Nominate</strong> someone to exercise these rights if you die or become unable to.</li>
        <li><strong>Grievance redressal:</strong> complain to our grievance officer, then to the Data Protection Board of India if you are not satisfied.</li>
      </ul>
      <p>
        We respond to requests within 30 days, and never later than the 90 days allowed by the DPDP Rules. Use the{" "}
        <Link href="/content-policy">correction and removal form</Link> or write to the grievance officer.
      </p>

      <h2>8. Security and breaches</h2>
      <p>
        We protect data with encryption in transit, access rules enforced inside the database, and logging. See our{" "}
        <Link href="/security">security page</Link>. If a personal data breach happens, we will tell affected people without
        delay and report it to the Data Protection Board of India within the time the Rules require.
      </p>

      <h2>9. Grievance officer</h2>
      <p>
        {GRIEVANCE_OFFICER.name}, {GRIEVANCE_OFFICER.designation}
        <br />
        Email: <a href={`mailto:${GRIEVANCE_OFFICER.email}`}>{GRIEVANCE_OFFICER.email}</a>
      </p>

      <h2>10. Changes to this policy</h2>
      <p>
        The version date is at the top. If we change how we use your data in a way that needs new consent, we will ask you
        again before doing it.
      </p>
    </StaticPage>
  );
}
