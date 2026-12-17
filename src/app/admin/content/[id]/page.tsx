import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { deletePost } from "../../actions";
import { ConfirmButton } from "../../ui";
import { PostEditor, type EditablePost } from "./PostEditor";

export const metadata = { title: "Edit story or guide" };

export default async function EditPost({ params, searchParams }: PageProps<"/admin/content/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const { sb } = await requireAdmin("content");
  const [{ data: sports }, post] = await Promise.all([
    sb.from("sports").select("id,name").order("name"),
    id === "new" ? Promise.resolve({ data: null }) : sb.from("posts").select("*").eq("id", id).maybeSingle(),
  ]);
  if (id !== "new" && !post.data) notFound();
  const p = (post.data as EditablePost | null) ?? {
    id: null, kind: typeof sp.kind === "string" && sp.kind === "guide" ? "guide" : "story", title: "", slug: "", excerpt: "", body_md: "",
    subject_name: "", sport_id: null, author_name: "CoachKhoj", cover_url: "", cover_credit: "", cover_credit_url: "", status: "draft", published_at: null,
  };
  return (
    <div>
      <Link href="/admin/content" className="text-sm text-muted hover:text-ink">← All stories & guides</Link>
      <h1 className="mt-2 font-display text-4xl font-semibold">{p.id ? "Edit" : "New"} {p.kind === "story" ? "coach story" : "guide"}</h1>
      {sp.saved && <p className="mt-4 rounded-xl bg-surface p-3 text-sm font-semibold">Saved.{p.status === "published" ? " Live on the site within a minute." : " It is a draft, so it is not public."}</p>}
      {typeof sp.error === "string" && <p className="mt-4 rounded-xl border border-brand-red p-3 text-sm text-brand-red">{sp.error}</p>}
      <PostEditor post={p} sports={sports ?? []} />
      {p.id && (
        <form action={deletePost} className="mt-10 border-t border-line pt-6">
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message="Delete this permanently? This cannot be undone. Unpublishing (set to Draft) is usually better.">Delete permanently</ConfirmButton>
        </form>
      )}
    </div>
  );
}
