import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { getLearningResources, getSportCityCounts, searchCoaches } from "@/lib/data";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About CoachKhoj",
  description: "CoachKhoj is a free, non-profit directory that helps athletes find coaches and gives coaches the recognition they deserve.",
  alternates: { canonical: "/about" },
};

export default async function About() {
  const [all, counts, courses] = await Promise.all([searchCoaches({ limit: 1 }), getSportCityCounts(), getLearningResources()]);
  const sports = new Set(counts.map((c) => c.sport_slug)).size;
  const cities = new Set(counts.map((c) => c.city_slug)).size;
  const asOf = new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  return (
    <StaticPage title="About CoachKhoj" intro="We all love sports. We want every athlete to find the right coach, and every good coach to be found.">
      <p>
        <strong>Khoj</strong> means “search”. CoachKhoj started in 2016 to help players in India find sports coaches near them.
        Today it is a free, non-profit directory run by {SITE.owner}, a Section 8 non-profit company.
      </p>
      <h2>CoachKhoj in numbers ({asOf})</h2>
      <ul>
        <li>{all.total} coaches listed across {sports} sports and {cities} cities</li>
        <li>{courses.length} free online courses for coaches, each with a free certificate</li>
        <li>₹0 charged to coaches or families, and no commission, ever</li>
      </ul>
      <h2 id="how-it-works">A listing portal, not a coaching academy</h2>
      <p>
        {SITE.name} does not run coaching programmes, academies, camps or classes, and does not employ coaches. Every coach listed
        here is independent. We help athletes and parents find coaches near them and contact them directly.
      </p>
      <ul>
        <li>We don&apos;t take bookings, collect fees or charge commission, from coaches or from families.</li>
        <li>Trials, fees, schedules, venues and safety are agreed directly between you and the coach.</li>
        <li>We never contact a coach&apos;s athletes, recruit them, or sell their details.</li>
      </ul>
      <h2>What we believe</h2>
      <ul>
        <li>Finding a coach should be free for athletes and parents.</li>
        <li>Coaches should not pay commission to be found.</li>
        <li>Coaches own their profile. Nothing about a coach is published without their approval.</li>
        <li>The people who build athletes deserve recognition. That is why we feature a <Link href="/coach-of-the-day">Coach of the Day</Link>.</li>
      </ul>
      <h2>Get involved</h2>
      <p>
        Are you a coach? <Link href="/for-coaches">Create your free profile</Link>. Know a great coach?{" "}
        <Link href="/nominate">Nominate them</Link>. Want to partner with us? <Link href="/contact">Get in touch</Link>.
      </p>
    </StaticPage>
  );
}
