import Link from "next/link";
import { deleteReview } from "./actions";
import { EmptyState } from "@/components/ui";
import { requireModule } from "@/lib/access";
import { getCoachById } from "@/lib/data";

export const metadata = { title: "My reviews" };

type Row = { id: string; coach_id: string; rating: number; body: string; status: string; created_at: string };

export default async function MyReviews({ searchParams }: PageProps<"/[lang]/me/reviews">) {
  const { sb, user } = await requireModule("visitor_reviews", "/me/reviews");
  const sp = await searchParams;
  const { data } = await sb.from("reviews").select("id,coach_id,rating,body,status,created_at").eq("user_id", user.id).order("created_at", { ascending: false });
  const rows = (data as Row[] | null) ?? [];
  const coaches = await Promise.all(rows.map((r) => getCoachById(r.coach_id)));

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">My reviews</h1>
      <p className="mt-1 text-muted">
        You can review coaches you contacted through CoachKhoj. Every review is checked by our team before it appears.
      </p>
      {sp.sent && (
        <p role="status" className="mt-4 rounded-xl bg-gold-soft p-3 text-sm">
          Thanks! Your review is waiting for a quick check and will appear on the coach&apos;s profile once approved.
        </p>
      )}
      <div className="mt-8 grid gap-3">
        {rows.length === 0 && (
          <EmptyState title="No reviews yet">
            Go to <Link href="/me/enquiries" className="underline">My enquiries</Link> to review a coach you contacted.
          </EmptyState>
        )}
        {rows.map((r, i) => {
          const c = coaches[i];
          return (
            <article key={r.id} className="rounded-2xl border border-line p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="font-semibold">
                  {c ? <Link href={`/coach/${c.slug}`} className="hover:underline">{c.full_name}</Link> : "Coach no longer listed"}{" "}
                  <span className="ml-1 text-gold-deep" aria-label={`${r.rating} out of 5`}>
                    {"★".repeat(r.rating)}
                    <span className="text-line">{"★".repeat(5 - r.rating)}</span>
                  </span>
                </p>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${r.status === "approved" ? "bg-ink text-white" : r.status === "rejected" ? "bg-brand-red/10 text-brand-red" : "border border-line"}`}>
                  {r.status === "pending" ? "Waiting for check" : r.status === "approved" ? "Live" : "Not published"}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm">{r.body}</p>
              <div className="mt-3 flex gap-4 text-sm">
                {c && (
                  <Link href={`/me/reviews/new?coach=${c.slug}`} className="font-semibold underline">
                    Edit
                  </Link>
                )}
                <form action={deleteReview}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="text-muted underline">Delete</button>
                </form>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
