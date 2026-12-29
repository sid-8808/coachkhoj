import Link from "next/link";
import { KIND_LABELS, PIPELINES, STAGE_LABELS, fmtDate, isPipeline, requireCrm, todayIST, type CrmContact, type Staff } from "@/lib/crm";
import { bulkAssign } from "../actions";
import { CrmNav, StagePill } from "../CrmNav";
import { inputCls } from "../../ui";

export const metadata = { title: "CRM contacts" };
const PER = 50;
const UUID = /^[0-9a-f-]{36}$/i;

export default async function Contacts({ searchParams }: PageProps<"/admin/crm/contacts">) {
  const sp = await searchParams;
  const { sb, full, user } = await requireCrm("/admin/crm/contacts");
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const pipeline = isPipeline(one("pipeline")) ? one("pipeline") : "";
  const stage = one("stage");
  const owner = one("owner");
  const q = one("q").slice(0, 80);
  const due = one("due") === "1";
  const sort = one("sort");
  const page = Math.max(1, Number(one("page")) || 1);

  let query = sb.from("crm_contacts").select("*", { count: "exact" });
  if (pipeline) query = query.eq("pipeline", pipeline);
  if (stage) query = query.eq("stage", stage);
  if (full && owner === "none") query = query.is("owner_id", null);
  else if (full && owner === "me") query = query.eq("owner_id", user.id);
  else if (full && UUID.test(owner)) query = query.eq("owner_id", owner);
  if (q) {
    const like = `%${q.replace(/[%_,()]/g, " ")}%`;
    query = query.or(`name.ilike.${like},organisation.ilike.${like},city.ilike.${like},sport.ilike.${like},email.ilike.${like}`);
  }
  if (due) query = query.lte("next_follow_up", todayIST()).not("stage", "in", "(claimed,not_interested,won,lost,closed)");
  query =
    sort === "recent"
      ? query.order("last_activity_at", { ascending: false, nullsFirst: false })
      : sort === "name"
        ? query.order("name")
        : query.order("next_follow_up", { ascending: true, nullsFirst: false }).order("updated_at", { ascending: false });
  const [{ data, count }, staffRes] = await Promise.all([query.range((page - 1) * PER, page * PER - 1), full ? sb.rpc("crm_staff") : Promise.resolve({ data: [] })]);
  const rows = (data ?? []) as CrmContact[];
  const staff = (staffRes.data ?? []) as Staff[];
  const who = new Map(staff.map((s) => [s.user_id, s.email]));
  const pages = Math.max(1, Math.ceil((count ?? 0) / PER));
  const qs = (extra: Record<string, string | number>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ pipeline, stage, owner, q, due: due ? "1" : "", sort, ...extra })) if (v !== "" && v !== undefined) p.set(k, String(v));
    return `/admin/crm/contacts?${p}`;
  };
  const today = todayIST();

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">{full ? "Contacts" : "My contacts"}</h1>
      <div className="mt-6">
        <CrmNav active="contacts" full={full} />
      </div>
      {typeof sp.deleted === "string" && <p className="mb-4 rounded-xl bg-surface p-3 text-sm font-semibold">Contact deleted.</p>}

      <form className="grid gap-3 rounded-2xl border border-line p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input name="q" defaultValue={q} placeholder="Name, organisation, city, sport" className={`${inputCls} lg:col-span-2`} />
        <select name="pipeline" defaultValue={pipeline} className={inputCls}>
          <option value="">All pipelines</option>
          {Object.entries(PIPELINES).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
        <select name="stage" defaultValue={stage} className={inputCls}>
          <option value="">All stages</option>
          {(pipeline ? PIPELINES[pipeline as keyof typeof PIPELINES].stages : Object.keys(STAGE_LABELS)).map((st) => (
            <option key={st} value={st}>
              {STAGE_LABELS[st]}
            </option>
          ))}
        </select>
        {full ? (
          <select name="owner" defaultValue={owner} className={inputCls}>
            <option value="">Anyone</option>
            <option value="me">Assigned to me</option>
            <option value="none">Unassigned</option>
            {staff.map((s) => (
              <option key={s.user_id} value={s.user_id}>
                {s.email}
              </option>
            ))}
          </select>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-sm">
            <input type="checkbox" name="due" value="1" defaultChecked={due} /> Due
          </label>
          <button className="ml-auto rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white">Filter</button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted">{count ?? 0} contacts</p>
        <p className="flex gap-3">
          Sort:
          <Link href={qs({ sort: "", page: 1 })} className={!sort ? "font-semibold" : "underline"}>
            follow-up
          </Link>
          <Link href={qs({ sort: "recent", page: 1 })} className={sort === "recent" ? "font-semibold" : "underline"}>
            recent activity
          </Link>
          <Link href={qs({ sort: "name", page: 1 })} className={sort === "name" ? "font-semibold" : "underline"}>
            name
          </Link>
        </p>
      </div>

      <form action={bulkAssign}>
        <input type="hidden" name="back" value={qs({ page })} />
        <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-surface text-left">
              <tr>
                {full && <th className="w-8 p-3" aria-label="Select" />}
                <th className="p-3 font-semibold">Name</th>
                <th className="p-3 font-semibold">Pipeline</th>
                <th className="p-3 font-semibold">Stage</th>
                <th className="p-3 font-semibold">Sport / city</th>
                {full && <th className="p-3 font-semibold">Owner</th>}
                <th className="p-3 font-semibold">Follow-up</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-t border-line align-top">
                  {full && (
                    <td className="p-3">
                      <input type="checkbox" name="ids" value={c.id} aria-label={`Select ${c.name}`} />
                    </td>
                  )}
                  <td className="p-3">
                    <Link href={`/admin/crm/contacts/${c.id}`} className="font-semibold hover:underline">
                      {c.name}
                    </Link>
                    <span className="block text-xs text-muted">
                      {[KIND_LABELS[c.kind], c.organisation].filter(Boolean).join(" · ")}
                    </span>
                  </td>
                  <td className="p-3 text-muted">{PIPELINES[c.pipeline].label}</td>
                  <td className="p-3">
                    <StagePill stage={c.stage} label={STAGE_LABELS[c.stage] ?? c.stage} />
                  </td>
                  <td className="p-3 text-muted">{[c.sport, c.city].filter(Boolean).join(" · ") || "–"}</td>
                  {full && <td className="p-3 text-muted">{c.owner_id ? (who.get(c.owner_id) ?? "Staff") : <em>Unassigned</em>}</td>}
                  <td className={`p-3 ${c.next_follow_up && c.next_follow_up <= today ? "font-semibold text-brand-red" : "text-muted"}`}>{fmtDate(c.next_follow_up)}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-muted">
                    {full ? "No contacts match." : "Nothing assigned to you yet. An admin assigns contacts to volunteers."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {full && rows.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span>Assign selected to</span>
            <select name="owner_id" className="rounded-xl border border-line px-3 py-2">
              <option value="">Nobody (unassign)</option>
              {staff.map((s) => (
                <option key={s.user_id} value={s.user_id}>
                  {s.email}
                </option>
              ))}
            </select>
            <button className="rounded-xl bg-gold px-4 py-2 font-semibold text-ink hover:bg-gold-deep">Assign</button>
          </div>
        )}
      </form>

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4 text-sm">
          {page > 1 && (
            <Link href={qs({ page: page - 1 })} className="underline">
              Previous
            </Link>
          )}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Link href={qs({ page: page + 1 })} className="underline">
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
