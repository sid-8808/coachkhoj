import Link from "next/link";
import { EmptyState } from "@/components/ui";
import { requireModule } from "@/lib/access";

export const metadata = { title: "My enquiries" };

type Row = { id: string; coach_slug: string; coach_name: string; sport_name: string; message: string; status: string; created_at: string; reviewed: boolean };

const STATUS: Record<string, [string, string]> = {
  new: ["Sent", "The coach hasn't marked it yet."],
  replied: ["Coach replied", "Check your email, phone or WhatsApp."],
  closed: ["Closed", "The coach has closed this enquiry."],
};

export default async function MyEnquiries() {
  const a = await requireModule("visitor_enquiries", "/me/enquiries");
  const { data } = await a.sb.rpc("my_enquiries");
  const rows = (data as Row[] | null) ?? [];
  const canReview = a.modules.has("visitor_reviews");
  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">My enquiries</h1>
      <p className="mt-1 text-muted">
        Enquiries you sent while signed in. Coaches reply to you directly by email or phone, so look there for their answer.
      </p>
      <div className="mt-8 grid gap-3">
        {rows.length === 0 && (
          <EmptyState title="No enquiries yet">
            Send one from any coach&apos;s profile while signed in and it will show here.
          </EmptyState>
        )}
        {rows.map((e) => {
          const [label, tip] = STATUS[e.status] ?? ["Sent", ""];
          return (
            <article key={e.id} className="rounded-2xl border border-line p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/coach/${e.coach_slug}`} className="font-semibold underline-offset-2 hover:underline">
                    {e.coach_name}
                  </Link>
                  <p className="text-sm text-muted">
                    {e.sport_name} · {new Date(e.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${e.status === "replied" ? "bg-gold" : "border border-line"}`} title={tip}>
                  {label}
                </span>
              </div>
              <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm text-ink/80">{e.message}</p>
              {canReview && !e.reviewed && (
                <Link href={`/me/reviews/new?coach=${e.coach_slug}`} className="mt-3 inline-block text-sm font-semibold underline">
                  Trained with {e.coach_name.split(" ")[0]}? Write a review
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
