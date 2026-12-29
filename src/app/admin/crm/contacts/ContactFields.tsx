import { KINDS, KIND_LABELS, type CrmContact, type Staff } from "@/lib/crm";
import { Label, inputCls } from "../../ui";

/** Shared fields for creating and editing a contact. */
export function ContactFields({ c, staff, full }: { c?: Partial<CrmContact>; staff: Staff[]; full: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Label label="Name *">
        <input name="name" required maxLength={160} defaultValue={c?.name ?? ""} className={inputCls} />
      </Label>
      <Label label="Type">
        <select name="kind" defaultValue={c?.kind ?? "other"} className={inputCls}>
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {KIND_LABELS[k]}
            </option>
          ))}
        </select>
      </Label>
      <Label label="Organisation">
        <input name="organisation" maxLength={160} defaultValue={c?.organisation ?? ""} className={inputCls} />
      </Label>
      <Label label="Role or title">
        <input name="role_title" maxLength={120} defaultValue={c?.role_title ?? ""} className={inputCls} />
      </Label>
      <Label label="Email">
        <input name="email" type="email" maxLength={200} defaultValue={c?.email ?? ""} className={inputCls} />
      </Label>
      <Label label="Phone / WhatsApp">
        <input name="phone" type="tel" maxLength={40} defaultValue={c?.phone ?? ""} className={inputCls} />
      </Label>
      <Label label="City">
        <input name="city" maxLength={80} defaultValue={c?.city ?? ""} className={inputCls} />
      </Label>
      <Label label="Sport">
        <input name="sport" maxLength={60} defaultValue={c?.sport ?? ""} className={inputCls} />
      </Label>
      <Label label="Website or social link">
        <input name="website" maxLength={300} defaultValue={c?.website ?? ""} className={inputCls} />
      </Label>
      <Label label="Source" hint="Where this contact came from, e.g. event, referral">
        <input name="source" maxLength={80} defaultValue={c?.source ?? ""} className={inputCls} />
      </Label>
      <Label label="Next follow-up">
        <input name="next_follow_up" type="date" defaultValue={c?.next_follow_up ?? ""} className={inputCls} />
      </Label>
      <Label label="Deal value (₹)" hint="Sponsors and partners only">
        <input name="value_inr" inputMode="numeric" defaultValue={c?.value_inr ?? ""} className={inputCls} />
      </Label>
      <Label label="Tags" hint="Comma-separated, e.g. mumbai, cricket, hot">
        <input name="tags" maxLength={300} defaultValue={(c?.tags ?? []).join(", ")} className={inputCls} />
      </Label>
      {full && (
        <Label label="Owner">
          <select name="owner_id" defaultValue={c?.owner_id ?? ""} className={inputCls}>
            <option value="">Unassigned</option>
            {staff.map((s) => (
              <option key={s.user_id} value={s.user_id}>
                {s.email} ({s.role})
              </option>
            ))}
          </select>
        </Label>
      )}
      <div className="sm:col-span-2">
        <Label label="Notes">
          <textarea name="notes" rows={4} maxLength={4000} defaultValue={c?.notes ?? ""} className={inputCls} />
        </Label>
      </div>
    </div>
  );
}
