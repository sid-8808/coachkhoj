import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "National coaches" };

export default async function National({ searchParams }: PageProps<"/admin/national">) {
  const sp = await searchParams;
  const { sb } = await requireAdmin("national");
  const { data } = await sb.from("national_coaches").select("id,full_name,team,role,as_of,active,photo_url,sport:sports(name)").order("sort_order");
  type Row = { id: string; full_name: string; team: string; role: string; as_of: string; active: boolean; photo_url: string | null; sport: { name: string } | null };
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-semibold">National coaches</h1>
        <Link href="/admin/national/new" className="rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">Add coach</Link>
      </div>
      <p className="mt-2 text-sm text-muted">When a coach changes, edit the entry (name, source link, date) rather than adding a new one. Add a photo only if the coach sent it to you.</p>
      {sp.saved && <p className="mt-4 rounded-xl bg-surface p-3 text-sm font-semibold">Saved.</p>}
      <ul className="mt-6 divide-y divide-line rounded-2xl border border-line">
        {((data ?? []) as unknown as Row[]).map((n) => (
          <li key={n.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <Link href={`/admin/national/${n.id}`} className="font-semibold hover:underline">{n.full_name}</Link>
              <p className="text-xs text-muted">{n.sport?.name} · {n.team} · {n.role} · as of {n.as_of}{n.photo_url ? " · has photo" : ""}{!n.active && " · hidden"}</p>
            </div>
            <Link href={`/admin/national/${n.id}`} className="rounded-xl border border-ink px-3 py-1.5 text-sm font-semibold">Edit</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
