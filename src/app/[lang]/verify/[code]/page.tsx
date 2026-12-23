import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LearningBadge } from "@/components/LearningBadge";
import { ButtonLink, Container } from "@/components/ui";
import { tierInfo } from "@/lib/badges";
import { verifyBadge } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[lang]/verify/[code]">): Promise<Metadata> {
  const { code } = await params;
  const v = await verifyBadge(code);
  return {
    title: v?.learning_badge ? `${v.full_name}: ${tierInfo(v.learning_badge).label}` : "Check a learning badge",
    robots: { index: false, follow: false },
  };
}

const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default async function Verify({ params }: PageProps<"/[lang]/verify/[code]">) {
  const { code } = await params;
  const v = await verifyBadge(code);
  if (!v) notFound();

  return (
    <Container className="max-w-3xl py-14">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">Badge check</p>
      {v.learning_badge ? (
        <>
          <h1 className="mt-3 font-display text-4xl font-semibold">
            Valid: {v.full_name} holds the {tierInfo(v.learning_badge).label} badge
          </h1>
          <div className="mt-5">
            <LearningBadge tier={v.learning_badge} size="lg" />
          </div>
          <p className="mt-4 text-sm text-muted">
            {v.sport_name} coach · badge level since {v.learning_badge_at ? fmt(v.learning_badge_at) : "—"} · {v.learning_courses} approved
            course{v.learning_courses === 1 ? "" : "s"}
          </p>
        </>
      ) : (
        <h1 className="mt-3 font-display text-4xl font-semibold">This badge is no longer active</h1>
      )}

      {v.courses.length > 0 && (
        <div className="mt-8 rounded-2xl border border-line p-6">
          <p className="font-semibold">Courses checked by CoachKhoj</p>
          <ul className="mt-3 divide-y divide-line text-sm">
            {v.courses.map((c) => (
              <li key={c.title} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  {c.title} <span className="text-muted">· {c.provider}</span>
                </span>
                <span className="text-muted">{fmt(c.completed_on)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {v.learning_badge && <ButtonLink href={`/verify/${code}/certificate.pdf`}>Download certificate (PDF)</ButtonLink>}
        {v.published && (
          <ButtonLink href={`/coach/${v.slug}`} variant="outline">
            View coach profile
          </ButtonLink>
        )}
      </div>

      <p className="mt-10 text-xs text-muted">
        CoachKhoj learning badges recognise coaches who completed free courses listed on our{" "}
        <Link href="/learn" className="underline">
          Learn page
        </Link>
        . A CoachKhoj reviewer checked each course certificate by hand. The badge is not a coaching qualification or licence; the course certificates
        are issued by the organisations that run the courses.
      </p>
    </Container>
  );
}
