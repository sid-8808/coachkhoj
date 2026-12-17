import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Learn courses" };
const TOPIC: Record<string, string> = { general: "Coaching skills", safety: "Safety & welfare", sport: "Sport-specific" };

export default async function Courses({ searchParams }: PageProps<"/admin/courses">) {
  const sp = await searchParams;
  const { sb } = await requireAdmin("courses");
  const { data } = await sb.from("learning_resources").select("id,title,provider,topic,active,last_checked,url").order("sort_order");
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-semibold">Learn courses</h1>
        <Link href="/admin/courses/new" className="rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">
          Add course
        </Link>
      </div>
      <p className="mt-2 text-sm text-muted">Rule: free to take and a free certificate. Untick “Show on site” instead of deleting; coaches may already have certificates for it.</p>
      {sp.saved && <p className="mt-4 rounded-xl bg-surface p-3 text-sm font-semibold">Saved.</p>}
      <ul className="mt-6 divide-y divide-line rounded-2xl border border-line">
        {(data ?? []).map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <Link href={`/admin/courses/${c.id}`} className="font-semibold hover:underline">{c.title}</Link>
              <p className="text-xs text-muted">
                {c.provider} · {TOPIC[c.topic]} · link checked {c.last_checked}
                {!c.active && " · hidden"}
              </p>
            </div>
            <div className="flex gap-2 text-sm">
              <a href={c.url} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-line px-3 py-1.5 hover:border-ink">Open ↗</a>
              <Link href={`/admin/courses/${c.id}`} className="rounded-xl border border-ink px-3 py-1.5 font-semibold">Edit</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
