import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Stories & guides" };

export default async function ContentList({ searchParams }: PageProps<"/admin/content">) {
  const sp = await searchParams;
  const kind = sp.kind === "story" || sp.kind === "guide" ? sp.kind : null;
  const { sb } = await requireAdmin("content");
  let q = sb.from("posts").select("id,title,kind,status,slug,published_at,updated_at").order("updated_at", { ascending: false });
  if (kind) q = q.eq("kind", kind);
  const { data } = await q;
  const tab = (k: string | null, label: string) => (
    <Link href={k ? `/admin/content?kind=${k}` : "/admin/content"} className={`rounded-full px-4 py-2 text-sm ${kind === k ? "bg-ink text-white" : "border border-line"}`}>
      {label}
    </Link>
  );
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-semibold">Stories & guides</h1>
        <Link href="/admin/content/new" className="rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">
          New story or guide
        </Link>
      </div>
      {sp.deleted && <p className="mt-4 rounded-xl bg-surface p-3 text-sm font-semibold">Deleted.</p>}
      <div className="mt-6 flex gap-2">
        {tab(null, "All")}
        {tab("story", "Coach stories")}
        {tab("guide", "Guides")}
      </div>
      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
        {(data ?? []).map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <Link href={`/admin/content/${p.id}`} className="font-semibold hover:underline">
                {p.title}
              </Link>
              <p className="text-xs text-muted">
                {p.kind === "story" ? "Coach story" : "Guide"} · {p.status === "published" ? "Published" : "Draft"} · edited{" "}
                {new Date(p.updated_at).toLocaleDateString("en-IN")}
              </p>
            </div>
            <div className="flex gap-2 text-sm">
              {p.status === "published" && (
                <a href={`/${p.kind === "story" ? "coach-stories" : "blog"}/${p.slug}`} target="_blank" className="rounded-xl border border-line px-3 py-1.5 hover:border-ink">
                  View ↗
                </a>
              )}
              <Link href={`/admin/content/${p.id}`} className="rounded-xl border border-ink px-3 py-1.5 font-semibold">
                Edit
              </Link>
            </div>
          </li>
        ))}
        {!data?.length && <li className="p-6 text-sm text-muted">Nothing here yet.</li>}
      </ul>
    </div>
  );
}
