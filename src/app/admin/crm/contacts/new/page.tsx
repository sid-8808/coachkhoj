import { PIPELINES, isPipeline, requireCrm, type Staff } from "@/lib/crm";
import { createContact } from "../../actions";
import { CrmNav } from "../../CrmNav";
import { ContactFields } from "../ContactFields";
import { Label, SaveButton, inputCls } from "../../../ui";

export const metadata = { title: "Add CRM contact" };

export default async function NewContact({ searchParams }: PageProps<"/admin/crm/contacts/new">) {
  const sp = await searchParams;
  const { sb, full } = await requireCrm("/admin/crm/contacts/new");
  const staff = full ? (((await sb.rpc("crm_staff")).data ?? []) as Staff[]) : [];
  const pipeline = isPipeline(sp.pipeline) ? sp.pipeline : "partner";
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl font-semibold">Add a contact</h1>
      <div className="mt-6">
        <CrmNav active="new" full={full} />
      </div>
      {sp.err && <p className="mb-4 rounded-xl bg-brand-red/10 p-3 text-sm font-semibold text-brand-red">Please check the fields and try again.</p>}
      <p className="mb-5 rounded-xl bg-surface p-3 text-sm">
        Only add people who have agreed to be contacted, or whose business details are public. Don&apos;t copy personal numbers from private groups.
      </p>
      <form action={createContact} className="grid gap-5">
        <Label label="Pipeline">
          <select name="pipeline" defaultValue={pipeline} className={inputCls}>
            {Object.entries(PIPELINES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </Label>
        <ContactFields staff={staff} full={full} />
        <div>
          <SaveButton>Add contact</SaveButton>
        </div>
      </form>
    </div>
  );
}
