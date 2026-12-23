import Link from "next/link";
import { notFound } from "next/navigation";
import { submitReview } from "../actions";
import { inputCls } from "@/components/Forms";
import { requireModule } from "@/lib/access";
import { getCoach } from "@/lib/data";

export const metadata = { title: "Review a coach" };

const ERR: Record<string, string> = {
  rating: "Choose a star rating.",
  short: "Please write at least 20 characters about your experience.",
  name: "Add the name to show with your review.",
  honest: "Please confirm the review is your own honest experience.",
  failed: "We couldn't save that. You can only review a coach you sent an enquiry to on CoachKhoj.",
};

export default async function NewReview({ searchParams }: PageProps<"/[lang]/me/reviews/new">) {
  const { sb, user } = await requireModule("visitor_reviews", "/me/reviews");
  const sp = await searchParams;
  const slug = typeof sp.coach === "string" ? sp.coach : "";
  const coach = slug ? await getCoach(slug) : null;
  if (!coach) notFound();
  const [{ data: allowed }, { data: mine }] = await Promise.all([
    sb.rpc("can_review", { p_coach: coach.id }),
    sb.from("reviews").select("rating,body,display_name").eq("coach_id", coach.id).eq("user_id", user.id).maybeSingle(),
  ]);
  const meta = user.user_metadata as { full_name?: string; name?: string } | undefined;
  const full = meta?.full_name ?? meta?.name ?? "";
  const defaultName = mine?.display_name ?? (full ? `${full.split(" ")[0]} ${full.split(" ")[1]?.[0] ?? ""}`.trim() : "");
  const err = typeof sp.err === "string" ? ERR[sp.err] : null;

  if (!allowed && !mine) {
    return (
      <div className="max-w-xl rounded-3xl bg-surface p-8">
        <h1 className="font-display text-3xl font-semibold">Review {coach.full_name}</h1>
        <p className="mt-3 text-muted">
          You can review a coach after sending them an enquiry on CoachKhoj while signed in. It keeps reviews honest.
        </p>
        <Link href={`/coach/${coach.slug}`} className="mt-5 inline-block font-semibold underline">
          Go to {coach.full_name.split(" ")[0]}&apos;s profile
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-4xl font-semibold">{mine ? "Edit your review" : "Review"} of {coach.full_name}</h1>
      <p className="mt-1 text-muted">Share what training with them was like. Keep children&apos;s names and personal details out.</p>
      {err && (
        <p role="alert" className="mt-4 rounded-xl bg-brand-red/10 p-3 text-sm text-brand-red">
          {err}
        </p>
      )}
      <form action={submitReview} className="mt-6 grid gap-5">
        <input type="hidden" name="coach_id" value={coach.id} />
        <input type="hidden" name="slug" value={coach.slug} />
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Your rating</legend>
          <div className="flex flex-row-reverse justify-end gap-1">
            {[5, 4, 3, 2, 1].map((n) => (
              <label key={n} className="cursor-pointer text-3xl text-line has-[:checked]:text-gold-deep hover:text-gold-deep [&:has(:checked)~label]:text-gold-deep [&:hover~label]:text-gold-deep">
                <input type="radio" name="rating" value={n} defaultChecked={mine?.rating === n} className="sr-only" required />
                <span aria-label={`${n} star${n > 1 ? "s" : ""}`}>★</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="grid gap-1.5 text-sm font-medium">
          Your review
          <textarea name="body" rows={6} minLength={20} maxLength={1500} required defaultValue={mine?.body ?? ""} className={inputCls} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Name shown with the review
          <input name="display_name" required minLength={2} maxLength={60} defaultValue={defaultName} placeholder="e.g. Priya S." className={inputCls} />
          <span className="text-xs font-normal text-muted">First name and initial is enough.</span>
        </label>
        <label className="flex gap-2 text-sm">
          <input type="checkbox" name="honest" required className="mt-0.5" />
          This is my own honest experience, and I&apos;m not related to or paid by this coach.
        </label>
        <button className="rounded-xl bg-gold px-5 py-3 text-sm font-semibold hover:bg-gold-deep">{mine ? "Update review" : "Send for review"}</button>
      </form>
    </div>
  );
}
