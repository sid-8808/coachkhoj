import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { moderateCoach } from "../actions";
import { inputCls } from "../ui";

export const metadata = { title: "Coach profiles" };

type Row = {
  id: string; slug: string; full_name: string; status: string; verified: boolean; source: string; user_id: string | null;
  learning_badge: string | null; updated_at: string; sport: { name: string } | null; city: { name: string } | null;
};

function Act({ id, action, label, strong = false }: { id: string; action: string; label: string; strong?: boolean }) {
  return (
    <form action={moderateCoach}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="action" value={action} />
      <button className={`rounded-xl px-3 py-1.5 text-sm ${strong ? "border border-ink font-semibold" : "border border-line hover:border-ink"}`}>{label}</button>
    </form>
  );
}

export default async function Coaches({ searchParams }: PageProps<"/admin/coaches">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const { sb } = await requireAdmin("coaches");
  let query = sb
    .from("coaches")
    .select("id,slug,full_name,status,verified,source,user_id,learning_badge,updated_at,sport:sports(name),city:cities(name)", { count: "exact" })
    .order("updated_at", { ascending: false })
    .limit(50);
  if (q) query = query.ilike("full_name", `%${q.replace(/[%_]/g, "")}%`);
  if (["published", "draft", "suspended"].includes(status)) query = query.eq("status", status);
  if (status === "unverified-claimed") query = query.eq("verified", false).not("user_id", "is", null).eq("status", "published");
  const { data, count } = await query;
  const rows = (data ?? []) as unknown as Row[];

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">Coach profiles</h1>
      <p className="mt-2 max-w-3xl text-sm text-muted">
        Coaches own their profiles, so admins don&apos;t edit their content. You can verify a coach (after checking their identity and qualifications),
        hide a profile, or suspend it for breaking the content policy. Every change is logged.
      </p>
      <form className="mt-6 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search by name" className={`${inputCls} max-w-xs`} />
        <select name="status" defaultValue={status} className={`${inputCls} max-w-xs`}>
          <option value="">All</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="suspended">Suspended</option>
          <option value="unverified-claimed">Claimed but not verified</option>
        </select>
        <button className="rounded-xl bg-ink px-4 text-sm font-semibold text-white">Filter</button>
      </form>
      <p className="mt-3 text-xs text-muted">{count ?? 0} matching{(count ?? 0) > 50 ? " (showing the latest 50)" : ""}</p>
      <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
        {rows.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <Link href={`/coach/${c.slug}`} target="_blank" className="font-semibold hover:underline">{c.full_name}</Link>
              <p className="text-xs text-muted">
                {[c.sport?.name, c.city?.name].filter(Boolean).join(" · ")} · {c.status}
                {c.verified ? " · verified" : ""}
                {c.user_id ? " · claimed" : c.source === "imported" ? " · migrated, unclaimed" : ""}
                {c.learning_badge ? ` · ${c.learning_badge} learner` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {c.verified ? <Act id={c.id} action="unverify" label="Remove verified" /> : c.user_id && <Act id={c.id} action="verify" label="Verify" strong />}
              {c.status === "published" && <Act id={c.id} action="unpublish" label="Hide" />}
              {c.status === "draft" && c.source === "imported" && !c.user_id && <Act id={c.id} action="publish" label="Show again" />}
              {c.status === "suspended" ? <Act id={c.id} action="unsuspend" label="Lift suspension" /> : <Act id={c.id} action="suspend" label="Suspend" />}
            </div>
          </li>
        ))}
        {!rows.length && <li className="p-6 text-sm text-muted">No coaches match.</li>}
      </ul>
    </div>
  );
}
