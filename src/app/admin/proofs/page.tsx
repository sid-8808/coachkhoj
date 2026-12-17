import Link from "next/link";
import { requireModule } from "@/lib/access";
import { reviewCompletion } from "./actions";

export const metadata = { title: "Review course proofs" };

type Row = {
  id: string;
  status: "pending" | "approved" | "rejected";
  completed_on: string;
  created_at: string;
  proof_path: string;
  review_note: string | null;
  coach: { full_name: string; slug: string; status: string } | null;
  resource: { title: string; provider: string; topic: string } | null;
};

export default async function ReviewProofs({ searchParams }: PageProps<"/admin/proofs">) {
  const sp = await searchParams;
  const show = sp.show === "recent" ? "recent" : "pending";
  const { sb } = await requireModule("proofs", "/admin/proofs");
  let q = sb
    .from("course_completions")
    .select("id,status,completed_on,created_at,proof_path,review_note,coach:coaches(full_name,slug,status),resource:learning_resources(title,provider,topic)")
    .limit(100);
  q = show === "pending"
    ? q.eq("status", "pending").order("created_at", { ascending: true })
    : q.neq("status", "pending").order("reviewed_at", { ascending: false });
  const { data } = await q;
  const rows = (data ?? []) as unknown as Row[];
  const signed = await Promise.all(
    rows.map(async (r) => (await sb.storage.from("course-proofs").createSignedUrl(r.proof_path, 900)).data?.signedUrl ?? null),
  );

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">Course proofs</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Open each certificate. Approve only if it names this coach, matches the course, and comes from the course provider. Approving updates the
        coach&apos;s badge straight away.
      </p>
      <nav className="mt-6 flex gap-2 text-sm">
        <Link href="/admin/proofs" className={`rounded-full px-4 py-2 ${show === "pending" ? "bg-ink text-white" : "border border-line"}`}>
          Waiting
        </Link>
        <Link href="/admin/proofs?show=recent" className={`rounded-full px-4 py-2 ${show === "recent" ? "bg-ink text-white" : "border border-line"}`}>
          Reviewed
        </Link>
      </nav>
      {rows.length === 0 ? (
        <p className="mt-8 rounded-2xl bg-surface p-6 text-sm">{show === "pending" ? "Nothing waiting for review." : "No reviewed proofs yet."}</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((r, i) => (
            <li key={r.id} className="grid gap-4 rounded-2xl border border-line p-5 lg:grid-cols-[1fr_auto]">
              <div className="text-sm">
                <p className="font-semibold">
                  {r.coach ? (
                    <Link href={`/coach/${r.coach.slug}`} target="_blank" className="underline">
                      {r.coach.full_name}
                    </Link>
                  ) : (
                    "Unknown coach"
                  )}
                  <span className="font-normal text-muted"> · {r.coach?.status}</span>
                </p>
                <p className="mt-1">
                  {r.resource?.title} <span className="text-muted">({r.resource?.provider}, {r.resource?.topic})</span>
                </p>
                <p className="mt-1 text-xs text-muted">
                  Finished {r.completed_on} · sent {new Date(r.created_at).toLocaleDateString("en-IN")}
                  {r.status !== "pending" ? ` · ${r.status}` : ""}
                  {r.review_note ? ` · note: ${r.review_note}` : ""}
                </p>
                {signed[i] && (
                  <a href={signed[i]!} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block rounded-xl border border-ink px-3 py-1.5 font-semibold">
                    Open certificate ↗
                  </a>
                )}
              </div>
              {r.status === "pending" && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                  <form action={reviewCompletion}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="decision" value="approved" />
                    <button className="h-10 rounded-xl bg-gold px-4 text-sm font-semibold text-ink hover:bg-gold-deep">Approve</button>
                  </form>
                  <form action={reviewCompletion} className="flex gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="decision" value="rejected" />
                    <input
                      name="note"
                      required
                      maxLength={300}
                      placeholder="Reason, shown to the coach"
                      className="h-10 w-56 rounded-xl border border-line px-3 text-sm"
                    />
                    <button className="h-10 rounded-xl border border-ink px-4 text-sm font-semibold">Reject</button>
                  </form>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
