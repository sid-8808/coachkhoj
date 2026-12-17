import Link from "next/link";
import type { Metadata } from "next";
import { ButtonLink, Container, JsonLd, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "For coaches: get found by athletes, free",
  description: "Create a free coach profile on CoachKhoj. Get enquiries from athletes and parents near you, with no commission and full control of your data.",
  alternates: { canonical: "/for-coaches" },
};

const PROMISES = [
  ["We are not an academy", "CoachKhoj never runs classes, camps or coaching programmes. We will never compete with you."],
  ["Your athletes stay yours", "Enquiries go straight to you. We don't contact your athletes, recruit them, or resell their details."],
  ["No middleman", "No bookings through us, no fees collected by us, no commission. You agree terms directly with families."],
];

const FEATURES = [
  ["A public profile page", "Your sport, city, experience, certifications, achievements and fees on one page you can share anywhere."],
  ["Found in search", "Your profile appears on sport and city pages that parents find on Google."],
  ["Enquiries to your inbox", "Parents contact you through your profile. You get an email and see every enquiry in your dashboard."],
  ["Coach of the Day", "Published coaches who opt in can be featured on our homepage and social channels."],
  ["You stay in control", "Nothing is public until you publish. Edit, unpublish or delete your profile at any time."],
  ["Free, forever", "CoachKhoj is non-profit. No listing fee, no commission, no premium tier."],
  ["Learn and grow", "Free online courses from world sports bodies, each with a free certificate. Finish 3 or more to earn a CoachKhoj learning badge that ranks you higher in search."],
];

const FAQ: [string, string][] = [
  ["Is it really free?", "Yes. CoachKhoj is run by Kridati Sports Foundation, a non-profit. There is no listing fee, no commission and no paid tier."],
  ["Will my phone number be public?", "Only if you choose. For your phone and email you pick: don't share, share only with people who send an enquiry, or show on your profile."],
  ["Does CoachKhoj take bookings or payments?", "No. Families contact you and you agree trials, fees and schedules directly. We never handle money."],
  ["Can I delete my profile?", "Yes, at any time from your dashboard. Your profile comes off the site straight away."],
  ["How do I rank higher in search?", "Complete your profile with a photo, achievements and fees, and earn a CoachKhoj learning badge by finishing free courses on our Learn page."],
];

export default function ForCoaches() {
  return (
    <>
      <section className="border-b border-line bg-gradient-to-b from-gold-soft/60 to-white">
        <Container className="py-16 sm:py-24">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">For coaches</p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold leading-[1.05] sm:text-6xl">
            Your coaching deserves to be found.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-ink/75">
            Create a free profile in five minutes. Athletes and parents near you can find you, see your record and contact you
            directly. CoachKhoj is a listing portal, not an academy: we never coach, and we never come between you and your
            athletes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/login?next=/dashboard">Create my free profile</ButtonLink>
            <ButtonLink href="/coach-of-the-day" variant="outline">
              See Coach of the Day
            </ButtonLink>
          </div>
        </Container>
      </section>
      <Container className="py-16">
        <SectionHeading eyebrow="Our promise to coaches" title="We list you. We never compete with you." />
        <div className="mb-16 grid gap-4 md:grid-cols-3">
          {PROMISES.map(([t, d]) => (
            <div key={t} className="rounded-2xl border-2 border-ink p-6">
              <h2 className="font-semibold">{t}</h2>
              <p className="mt-2 text-sm text-muted">{d}</p>
            </div>
          ))}
        </div>
        <SectionHeading title="What you get" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-line p-6">
              <h2 className="font-semibold">{t}</h2>
              <p className="mt-2 text-sm text-muted">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 grid gap-8 rounded-3xl bg-ink p-8 text-white sm:p-12 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 className="font-display text-3xl font-semibold">Three steps to go live</h2>
            <ol className="mt-5 space-y-3 text-white/80">
              <li>1. Sign in with your email. No password needed.</li>
              <li>2. Fill in your sport, city, experience and fees. Add a photo.</li>
              <li>3. Press Publish. Your page is live and searchable.</li>
            </ol>
          </div>
          <div className="md:text-right">
            <ButtonLink href="/login?next=/dashboard">Get started, free</ButtonLink>
          </div>
        </div>

        <div className="mt-16 grid gap-6 rounded-3xl border border-line p-8 sm:p-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold">Already listed on the old CoachKhoj?</h2>
            <p className="mt-2 text-sm text-muted">
              We moved over the profiles coaches created on the original site. Search for your name, open your profile and press
              &ldquo;Claim this profile&rdquo;. You keep your details and can edit or delete them at any time.
            </p>
          </div>
          <div className="md:text-right">
            <Link href="/coaches" className="inline-block rounded-xl border border-ink px-5 py-3 text-sm font-semibold text-ink hover:bg-ink hover:text-white">
              Find my profile
            </Link>
          </div>
        </div>

        <div className="mt-16 max-w-3xl">
          <h2 className="font-display text-3xl font-semibold">Questions coaches ask</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {FAQ.map(([q, a]) => (
              <div key={q} className="py-5">
                <dt className="font-semibold text-ink">{q}</dt>
                <dd className="mt-1.5 text-sm text-muted">{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }}
      />
    </>
  );
}
