import Link from "next/link";
import { moderateReview } from "./actions";
import { SaveButton } from "../ui";
import { EmptyState } from "@/components/ui";
import { requireModule } from "@/lib/access";

export const metadata = { title: "Reviews" };

type Row = { id: string; coach_name: string; coach_slug: string; display_name: string; rating: number; body: string; status: string; created_at: string };

export default async function ReviewsQueue() {
  const { sb } = await requireModule("reviews", "/admin/reviews");
  const { data } = await sb.rpc("reviews_queue");
  const rows = (data as Row[] | null) ?? [];
  const pending = rows.filter((r) => r.status === "pending");
  const done = rows.filter((r) => r.status !== "pending").slice(0, 30);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Reviews</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Only parents and athletes who sent the coach an enquiry through CoachKhoj can review them. Approve reviews that describe a real
        experience. Reject abuse, personal details, adverts or anything about a child that identifies them.
      </p>

      <h2 className="mt-8 font-display text-xl font-semibold">Waiting ({pending.length})</h2>
      <div className="mt-3 grid gap-3">
        {pending.length === 0 && <EmptyState title="Nothing to review">New reviews appear here.</EmptyState>}
        {pending.map((r) => (
          <article key={r.id} className="rounded-2xl border border-gold bg-gold-soft/30 p-5">
            <p className="text-sm">
              <strong>{r.display_name}</strong> on{" "}
              <Link href={`/coach/${r.coach_slug}`} className="underline" target="_blank">
                {r.coach_name}
              </Link>{" "}
              · <span aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span> ·{" "}
              <span className="text-muted">{new Date(r.created_at).toLocaleDateString("en-IN")}</span>
            </p>
            <p className="mt-2 whitespace-pre-line text-sm">{r.body}</p>
            <div className="mt-3 flex flex-wrap items-end gap-2">
              <form action={moderateReview}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="status" value="approved" />
                <SaveButton>Approve</SaveButton>
              </form>
              <form action={moderateReview} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="status" value="rejected" />
                <input name="note" placeholder="Reason (kept internal)" maxLength={300} className="w-64 rounded-xl border border-line px-3 py-2 text-sm" />
                <SaveButton danger>Reject</SaveButton>
              </form>
            </div>
          </article>
        ))}
      </div>

      {done.length > 0 && (
        <>
          <h2 className="mt-10 font-display text-xl font-semibold">Recently decided</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line text-sm">
            {done.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                <span>
                  {r.display_name} on {r.coach_name} · {"★".repeat(r.rating)}
                </span>
                <span className="flex items-center gap-3">
                  <span className={`capitalize ${r.status === "rejected" ? "text-brand-red" : ""}`}>{r.status}</span>
                  <form action={moderateReview}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value="pending" />
                    <button className="text-xs underline">Undo</button>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
