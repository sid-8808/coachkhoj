import Link from "next/link";
import { LearningBadge } from "@/components/LearningBadge";
import { ButtonLink } from "@/components/ui";
import { currentTier, nextStep, TIERS, type BadgeTier } from "@/lib/badges";
import { userClient } from "@/lib/supabase/clients";
import { LearningTracker, type TrackerCourse } from "./LearningTracker";

export const metadata = { title: "My learning" };

export default async function MyLearning() {
  const sb = (await userClient())!;
  const { data: auth } = await sb.auth.getUser();
  const uid = auth.user!.id;
  const [{ data: coach }, { data: resources }, { data: completions }] = await Promise.all([
    sb.from("coaches").select("id,slug,full_name,learning_badge,learning_badge_code,learning_courses").eq("user_id", uid).maybeSingle(),
    sb.from("learning_resources").select("id,title,provider,topic,url,sport:sports(name)").eq("active", true).order("sort_order"),
    sb.from("course_completions").select("id,resource_id,status,completed_on,review_note,proof_path"),
  ]);

  if (!coach) {
    return (
      <div className="max-w-2xl rounded-2xl bg-surface p-8">
        <h1 className="font-display text-3xl font-semibold">My learning</h1>
        <p className="mt-3 text-muted">Create your coach profile first. Learning badges appear on your public profile.</p>
        <div className="mt-5">
          <ButtonLink href="/dashboard/profile">Create my profile</ButtonLink>
        </div>
      </div>
    );
  }

  type Res = { id: string; title: string; provider: string; topic: "general" | "safety" | "sport"; url: string; sport: { name: string } | null };
  const res = (resources ?? []) as unknown as Res[];
  const byRes = new Map((completions ?? []).map((c) => [c.resource_id as string, c]));
  const approved = res.filter((r) => byRes.get(r.id)?.status === "approved");
  const counts = {
    total: approved.length,
    safety: approved.filter((r) => r.topic === "safety").length,
    sport: approved.filter((r) => r.topic === "sport").length,
  };
  const tier = (coach.learning_badge as BadgeTier | null) ?? currentTier(counts);
  const next = nextStep(counts);
  const pending = (completions ?? []).filter((c) => c.status === "pending").length;

  const courses: TrackerCourse[] = res.map((r) => {
    const c = byRes.get(r.id);
    return {
      id: r.id,
      title: r.title,
      provider: r.provider,
      topic: r.topic,
      sport: r.sport?.name ?? null,
      url: r.url,
      completion: c
        ? { id: c.id as string, status: c.status as "pending" | "approved" | "rejected", completed_on: c.completed_on as string, note: (c.review_note as string) ?? null, proof_path: c.proof_path as string }
        : null,
    };
  });

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">My learning</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Finish free courses from the{" "}
        <Link href="/learn" className="underline">
          Learn page
        </Link>
        , upload the certificate each one gives you, and earn a CoachKhoj learning badge for your public profile. We check every upload by hand.
      </p>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div className="rounded-2xl border border-line p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Your badge</p>
          <div className="mt-3">{tier ? <LearningBadge tier={tier} size="lg" /> : <p className="font-semibold">No badge yet</p>}</div>
          <p className="mt-3 text-sm text-muted">
            {counts.total} approved course{counts.total === 1 ? "" : "s"}
            {pending ? `, ${pending} waiting for review` : ""}.
          </p>
          {next && (
            <p className="mt-2 text-sm">
              <span className="font-semibold">Next: {next.label}.</span> You need {next.missing.join(" and ")}.
            </p>
          )}
          {tier && coach.learning_badge_code && (
            <div className="mt-5 flex flex-wrap gap-2">
              <ButtonLink href={`/verify/${coach.learning_badge_code}/certificate.pdf`}>Download certificate (PDF)</ButtonLink>
              <ButtonLink href={`/verify/${coach.learning_badge_code}`} variant="outline">
                Public check page
              </ButtonLink>
            </div>
          )}
        </div>
        <div className="rounded-2xl bg-surface p-6 text-sm">
          <p className="font-semibold">Badge levels</p>
          <ul className="mt-3 space-y-2">
            {TIERS.map((t) => (
              <li key={t.tier} className="flex items-start gap-3">
                <LearningBadge tier={t.tier} />
                <span className="text-muted">{t.rule}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted">
            The badge recognises continued learning. It is not a coaching qualification or licence, and the course certificates are issued by the
            organisations that run them.
          </p>
        </div>
      </div>

      <h2 className="mt-12 font-display text-2xl font-semibold">Courses</h2>
      <p className="mt-1 text-sm text-muted">Upload the certificate as a PDF or photo (max 5 MB). Only you and CoachKhoj reviewers can see it.</p>
      <LearningTracker coachId={coach.id} userId={uid} courses={courses} />
    </div>
  );
}
