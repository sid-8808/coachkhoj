import type { Metadata } from "next";
import Link from "next/link";
import { StaticPage } from "@/components/StaticPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About CoachKhoj",
  description: "CoachKhoj is a free, non-profit directory that helps athletes find coaches and gives coaches the recognition they deserve.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <StaticPage title="About CoachKhoj" intro="We all love sports. We want every athlete to find the right coach, and every good coach to be found.">
      <p>
        <strong>Khoj</strong> means “search”. CoachKhoj started in 2016 to help players in India find sports coaches near them.
        Today it is a free, non-profit directory run by {SITE.owner}.
      </p>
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
