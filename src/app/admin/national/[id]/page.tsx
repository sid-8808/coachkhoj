import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { saveNational } from "../../actions";
import { ImageUpload } from "../../ImageUpload";
import { inputCls, Label, SaveButton } from "../../ui";

export const metadata = { title: "Edit national coach" };

export default async function EditNational({ params, searchParams }: PageProps<"/admin/national/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const { sb } = await requireAdmin("national");
  const [{ data: sports }, res] = await Promise.all([
    sb.from("sports").select("id,name").order("name"),
    id === "new" ? Promise.resolve({ data: null }) : sb.from("national_coaches").select("*").eq("id", id).maybeSingle(),
  ]);
  if (id !== "new" && !res.data) notFound();
  const n = res.data ?? { id: null, sport_id: 1, team: "Men", role: "Head coach", full_name: "", photo_url: null, photo_credit: null, photo_credit_url: null, source_url: "", as_of: new Date().toISOString().slice(0, 10), sort_order: 100, active: true };
  return (
    <div className="max-w-3xl">
      <Link href="/admin/national" className="text-sm text-muted hover:text-ink">← All national coaches</Link>
      <h1 className="mt-2 font-display text-4xl font-semibold">{n.id ? "Edit national coach" : "Add national coach"}</h1>
      {typeof sp.error === "string" && <p className="mt-4 rounded-xl border border-brand-red p-3 text-sm text-brand-red">{sp.error}</p>}
      <form action={saveNational} className="mt-6 grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="id" value={n.id ?? ""} />
        <Label label="Full name"><input name="full_name" defaultValue={n.full_name} required className={inputCls} /></Label>
        <Label label="Sport">
          <select name="sport_id" defaultValue={n.sport_id} className={inputCls}>
            {(sports ?? []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Label>
        <Label label="Team" hint="e.g. Men, Women, Recurve"><input name="team" defaultValue={n.team} required className={inputCls} /></Label>
        <Label label="Role"><input name="role" defaultValue={n.role} required className={inputCls} /></Label>
        <Label label="Source link" hint="A news or federation page confirming the role."><input name="source_url" type="url" defaultValue={n.source_url ?? ""} className={inputCls} /></Label>
        <Label label="Checked on"><input name="as_of" type="date" defaultValue={n.as_of} className={inputCls} /></Label>
        <Label label="Order" hint="Lower numbers show first."><input name="sort_order" type="number" defaultValue={n.sort_order} className={inputCls} /></Label>
        <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" name="active" defaultChecked={n.active} className="h-4 w-4 accent-ink" /> Show on site</label>
        <div className="sm:col-span-2">
          <ImageUpload name="photo_url" folder="national" label="Photo (one you are allowed to use)" defaultValue={n.photo_url} />
        </div>
        <Label label="Photo credit" hint="Shown under the photo, e.g. 'Photo: Hockey India' or 'Sent by the coach'."><input name="photo_credit" defaultValue={n.photo_credit ?? ""} maxLength={160} className={inputCls} /></Label>
        <Label label="Credit link" hint="Page the photo came from (https://)."><input name="photo_credit_url" type="url" defaultValue={n.photo_credit_url ?? ""} className={inputCls} /></Label>
        <div><SaveButton>Save</SaveButton></div>
      </form>
    </div>
  );
}
