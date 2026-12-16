import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Overview" };

export default async function AdminHome() {
  const { sb } = await requireAdmin();
  const c = (t: string, f?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    let q = sb.from(t).select("*", { count: "exact", head: true });
    if (f) q = f(q);
    return q.then((r: { count: number | null }) => r.count ?? 0);
  };
  const [proofs, msgs, noms, removals, published, drafts, posts, today] = await Promise.all([
    c("course_completions", (q) => q.eq("status", "pending")),
    c("contact_messages", (q) => q.is("handled_at", null)),
    c("nominations", (q) => q.is("handled_at", null)),
    c("removal_requests", (q) => q.eq("status", "open")),
    c("coaches", (q) => q.eq("status", "published")),
    c("coaches", (q) => q.neq("status", "published")),
    c("posts", (q) => q.eq("status", "draft")),
    c("featured_coaches", (q) => q.gte("feature_date", new Date().toISOString().slice(0, 10)).eq("approved", true)),
  ]);
  const todo = [
    { n: proofs, label: "certificates waiting for review", href: "/admin/proofs" },
    { n: removals, label: "removal or correction requests", href: "/admin/inbox?tab=removals" },
    { n: msgs, label: "unread contact messages", href: "/admin/inbox" },
    { n: noms, label: "new Coach of the Day nominations", href: "/admin/inbox?tab=nominations" },
  ];
  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">Overview</h1>
      <h2 className="mt-8 text-sm font-bold uppercase tracking-[0.18em] text-muted">To do</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {todo.map((t) => (
          <li key={t.href}>
            <Link href={t.href} className={`flex items-center gap-4 rounded-2xl border p-5 hover:border-ink ${t.n ? "border-ink" : "border-line"}`}>
              <span className="font-display text-4xl font-semibold">{t.n}</span>
              <span className="text-sm">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">Removal requests are personal-data requests: answer them first (the privacy policy promises a reply within 90 days at most).</p>
      <h2 className="mt-10 text-sm font-bold uppercase tracking-[0.18em] text-muted">Site</h2>
      <ul className="mt-3 grid gap-3 text-sm sm:grid-cols-4">
        <li className="rounded-2xl bg-surface p-4"><b className="block font-display text-2xl">{published}</b>published coaches</li>
        <li className="rounded-2xl bg-surface p-4"><b className="block font-display text-2xl">{drafts}</b>draft or suspended</li>
        <li className="rounded-2xl bg-surface p-4"><b className="block font-display text-2xl">{posts}</b>draft stories/guides</li>
        <li className="rounded-2xl bg-surface p-4"><b className="block font-display text-2xl">{today}</b>Coach of the Day scheduled ahead</li>
      </ul>
    </div>
  );
}
