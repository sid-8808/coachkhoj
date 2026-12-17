import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { deleteFeature, saveFeature } from "../actions";
import { ConfirmButton, inputCls, Label, SaveButton } from "../ui";

export const metadata = { title: "Coach of the Day" };

function dates() {
  const now = new Date();
  return { today: now.toISOString().slice(0, 10), weekAgo: new Date(now.getTime() - 7 * 864e5).toISOString().slice(0, 10) };
}

type Row = { feature_date: string; approved: boolean; story_md: string | null; coach: { full_name: string; slug: string; featured_opt_in: boolean } | null };

export default async function Featured({ searchParams }: PageProps<"/admin/featured">) {
  const sp = await searchParams;
  const { sb } = await requireAdmin("featured");
  const { today, weekAgo } = dates();
  const { data } = await sb
    .from("featured_coaches")
    .select("feature_date,approved,story_md,coach:coaches(full_name,slug,featured_opt_in)")
    .gte("feature_date", weekAgo)
    .order("feature_date");
  const rows = (data ?? []) as unknown as Row[];
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl font-semibold">Coach of the Day</h1>
      <p className="mt-2 text-sm text-muted">
        Schedule a coach for a date. Days with nothing scheduled pick a coach automatically from those who opted in. Only feature coaches who opted in, or
        have agreed in writing.
      </p>
      {sp.saved && <p className="mt-4 rounded-xl bg-surface p-3 text-sm font-semibold">Saved.</p>}
      {typeof sp.error === "string" && <p className="mt-4 rounded-xl border border-brand-red p-3 text-sm text-brand-red">{sp.error}</p>}
      <form action={saveFeature} className="mt-6 grid gap-4 rounded-2xl border border-line p-5 sm:grid-cols-2">
        <Label label="Date"><input type="date" name="feature_date" min={today} required className={inputCls} /></Label>
        <Label label="Coach profile address" hint="Paste the profile link or its last part, e.g. leroy-d-sa-8a42d8"><input name="coach_slug" required className={inputCls} /></Label>
        <div className="sm:col-span-2"><Label label="Write-up (optional)" hint="A short paragraph about why they are featured. Markdown allowed."><textarea name="story_md" rows={4} maxLength={4000} className={inputCls} /></Label></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="approved" defaultChecked className="h-4 w-4 accent-ink" /> Approved to show</label>
        <div className="sm:text-right"><SaveButton>Schedule</SaveButton></div>
      </form>
      <h2 className="mt-10 font-display text-2xl font-semibold">Scheduled</h2>
      <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
        {rows.map((r) => (
          <li key={r.feature_date} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">
                {new Date(r.feature_date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })} ·{" "}
                {r.coach ? <Link href={`/coach/${r.coach.slug}`} target="_blank" className="underline">{r.coach.full_name}</Link> : "Removed coach"}
              </p>
              <p className="text-xs text-muted">
                {r.approved ? "Approved" : "Not approved yet"}
                {r.coach && !r.coach.featured_opt_in ? " · coach has NOT opted in" : ""}
                {r.story_md ? " · has write-up" : ""}
              </p>
            </div>
            <form action={deleteFeature}>
              <input type="hidden" name="feature_date" value={r.feature_date} />
              <ConfirmButton message="Remove this from the schedule?">Remove</ConfirmButton>
            </form>
          </li>
        ))}
        {!rows.length && <li className="p-6 text-sm text-muted">Nothing scheduled. The site picks automatically each day.</li>}
      </ul>
    </div>
  );
}
