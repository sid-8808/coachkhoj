import { requireAdmin } from "@/lib/admin";
import { saveSettings } from "../actions";
import { inputCls, Label, SaveButton } from "../ui";

export const metadata = { title: "Site settings" };

export default async function Settings({ searchParams }: PageProps<"/admin/settings">) {
  const sp = await searchParams;
  const { sb } = await requireAdmin("settings");
  const { data } = await sb.from("site_settings").select("key,label,value,help").order("key");
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl font-semibold">Site settings</h1>
      <p className="mt-2 text-sm text-muted">Short texts shown across the site. Changes go live within a minute.</p>
      {sp.saved && <p className="mt-4 rounded-xl bg-surface p-3 text-sm font-semibold">Saved.</p>}
      <form action={saveSettings} className="mt-6 grid gap-5">
        {(data ?? []).map((s) => (
          <Label key={s.key} label={s.label} hint={s.help ?? undefined}>
            <textarea name={s.key} defaultValue={s.value} required rows={s.value.length > 90 ? 3 : 1} maxLength={400} className={inputCls} />
          </Label>
        ))}
        <div>
          <SaveButton>Save settings</SaveButton>
        </div>
      </form>
    </div>
  );
}
