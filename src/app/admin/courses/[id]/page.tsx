import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { saveCourse } from "../../actions";
import { inputCls, Label, SaveButton } from "../../ui";

export const metadata = { title: "Edit course" };

export default async function EditCourse({ params, searchParams }: PageProps<"/admin/courses/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const { sb } = await requireAdmin("courses");
  const [{ data: sports }, res] = await Promise.all([
    sb.from("sports").select("id,name").order("name"),
    id === "new" ? Promise.resolve({ data: null }) : sb.from("learning_resources").select("*").eq("id", id).maybeSingle(),
  ]);
  if (id !== "new" && !res.data) notFound();
  const c = res.data ?? { id: null, title: "", provider: "", topic: "general", sport_id: null, languages: ["English"], duration: "", description: "", certificate: "Free certificate on completion", audience_note: "", url: "", last_checked: new Date().toISOString().slice(0, 10), sort_order: 100, active: true };
  return (
    <div className="max-w-3xl">
      <Link href="/admin/courses" className="text-sm text-muted hover:text-ink">← All courses</Link>
      <h1 className="mt-2 font-display text-4xl font-semibold">{c.id ? "Edit course" : "Add course"}</h1>
      {typeof sp.error === "string" && <p className="mt-4 rounded-xl border border-brand-red p-3 text-sm text-brand-red">{sp.error}</p>}
      <form action={saveCourse} className="mt-6 grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="id" value={c.id ?? ""} />
        <div className="sm:col-span-2"><Label label="Course name"><input name="title" defaultValue={c.title} required className={inputCls} /></Label></div>
        <Label label="Run by"><input name="provider" defaultValue={c.provider} required className={inputCls} /></Label>
        <Label label="Course link" hint="The provider's own page, starting with https://"><input name="url" type="url" defaultValue={c.url} required className={inputCls} /></Label>
        <Label label="Topic">
          <select name="topic" defaultValue={c.topic} className={inputCls}>
            <option value="general">Coaching skills</option>
            <option value="safety">Safety & welfare</option>
            <option value="sport">Sport-specific</option>
          </select>
        </Label>
        <Label label="Sport (for sport-specific)">
          <select name="sport_id" defaultValue={c.sport_id ?? ""} className={inputCls}>
            <option value="">None</option>
            {(sports ?? []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Label>
        <div className="sm:col-span-2"><Label label="What coaches learn" hint="One or two sentences."><textarea name="description" defaultValue={c.description} required rows={3} maxLength={600} className={inputCls} /></Label></div>
        <Label label="Certificate" hint="What the provider gives, e.g. “Downloadable certificate”."><input name="certificate" defaultValue={c.certificate} required className={inputCls} /></Label>
        <Label label="Languages" hint="Comma-separated, e.g. English, Hindi"><input name="languages" defaultValue={(c.languages ?? []).join(", ")} className={inputCls} /></Label>
        <Label label="Duration"><input name="duration" defaultValue={c.duration ?? ""} className={inputCls} placeholder="e.g. 30 minutes" /></Label>
        <Label label="Note (optional)" hint="e.g. “Written for athletes”"><input name="audience_note" defaultValue={c.audience_note ?? ""} className={inputCls} /></Label>
        <Label label="Link last checked"><input name="last_checked" type="date" defaultValue={c.last_checked} className={inputCls} /></Label>
        <Label label="Order" hint="Lower numbers show first."><input name="sort_order" type="number" defaultValue={c.sort_order} className={inputCls} /></Label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="active" defaultChecked={c.active} className="h-4 w-4 accent-ink" /> Show on site</label>
        <p className="text-xs text-muted sm:col-span-2">Before saving, confirm on the provider&apos;s page that the course is free and the certificate is free.</p>
        <div><SaveButton>Save course</SaveButton></div>
      </form>
    </div>
  );
}
