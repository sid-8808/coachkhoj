import Link from "next/link";
import { notFound } from "next/navigation";
import { ACTIVITY_KINDS, PIPELINES, STAGE_LABELS, fmtDate, requireCrm, type CrmContact, type Staff } from "@/lib/crm";
import { addTask, deleteContact, logActivity, toggleTask, updateContact } from "../../actions";
import { CrmNav, StagePill } from "../../CrmNav";
import { ContactFields } from "../ContactFields";
import { ConfirmButton, Label, SaveButton, inputCls } from "../../../ui";

export const metadata = { title: "CRM contact" };

type Activity = { id: string; kind: string; body: string; created_by: string | null; created_at: string };
type Task = { id: string; title: string; due_on: string | null; done: boolean; assignee: string | null };

export default async function ContactPage({ params, searchParams }: PageProps<"/admin/crm/contacts/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const { sb, full, user } = await requireCrm(`/admin/crm/contacts/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await sb.from("crm_contacts").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const c = data as CrmContact;
  const [acts, tasks, staffRes, coach] = await Promise.all([
    sb.from("crm_activities").select("id,kind,body,created_by,created_at").eq("contact_id", id).order("created_at", { ascending: false }).limit(100),
    sb.from("crm_tasks").select("id,title,due_on,done,assignee").eq("contact_id", id).order("done").order("due_on", { nullsFirst: false }),
    full ? sb.rpc("crm_staff") : Promise.resolve({ data: [] }),
    c.coach_id ? sb.from("coaches").select("slug,user_id").eq("id", c.coach_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const staff = (staffRes.data ?? []) as Staff[];
  const who = (u: string | null) => (!u ? "System" : u === user.id ? "You" : (staff.find((s) => s.user_id === u)?.email ?? "Team member"));
  const stats = c.coach_id ? (await sb.rpc("claim_prompt_stats", { p_coach: c.coach_id })).data : null;
  const stat = (Array.isArray(stats) ? stats[0] : stats) as { views_30d?: number; waiting_enquiries?: number } | null;
  const coachRow = coach.data as { slug: string; user_id: string | null } | null;
  const back = `/admin/crm/contacts/${id}`;

  return (
    <div>
      <p className="text-sm text-muted">
        <Link href={`/admin/crm/contacts?pipeline=${c.pipeline}`} className="underline">
          {PIPELINES[c.pipeline].label}
        </Link>
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl font-semibold">{c.name}</h1>
        <StagePill stage={c.stage} label={STAGE_LABELS[c.stage] ?? c.stage} />
      </div>
      <div className="mt-6">
        <CrmNav active="contacts" full={full} />
      </div>
      {sp.saved && <p className="mb-4 rounded-xl bg-surface p-3 text-sm font-semibold">Saved.</p>}
      {sp.logged && <p className="mb-4 rounded-xl bg-surface p-3 text-sm font-semibold">Activity logged.</p>}
      {sp.err && <p className="mb-4 rounded-xl bg-brand-red/10 p-3 text-sm font-semibold text-brand-red">That didn&apos;t save. Check the fields and try again.</p>}

      {coachRow && (
        <div className="mb-6 rounded-2xl bg-gold-soft p-4 text-sm">
          <Link href={`/coach/${coachRow.slug}`} target="_blank" className="font-semibold underline">
            Open public profile ↗
          </Link>
          {" · "}
          {coachRow.user_id ? "Claimed by the coach." : "Not claimed yet."}
          {stat && (
            <>
              {" "}
              {stat.views_30d ?? 0} profile views in 30 days{(stat.waiting_enquiries ?? 0) > 0 ? `, ${stat.waiting_enquiries} parent messages waiting` : ""}. Use this when you call:
              coaches respond to real demand.
            </>
          )}
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
        <form action={updateContact} className="grid gap-5">
          <input type="hidden" name="id" value={c.id} />
          <Label label="Stage">
            <select name="stage" defaultValue={c.stage} className={inputCls}>
              {PIPELINES[c.pipeline].stages.map((st) => (
                <option key={st} value={st}>
                  {STAGE_LABELS[st]}
                </option>
              ))}
            </select>
          </Label>
          <ContactFields c={c} staff={staff} full={full} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SaveButton>Save contact</SaveButton>
            <span className="text-xs text-muted">
              Added {fmtDate(c.created_at)}
              {c.source ? ` · from ${c.source}` : ""} · updated {fmtDate(c.updated_at)}
            </span>
          </div>
        </form>

        <aside className="grid content-start gap-6">
          <section id="activity" className="rounded-2xl border border-line p-4">
            <h2 className="font-semibold">Log a call, message or note</h2>
            <form action={logActivity} className="mt-3 grid gap-3">
              <input type="hidden" name="contact_id" value={c.id} />
              <select name="kind" defaultValue="call" className={inputCls}>
                {ACTIVITY_KINDS.map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
              <textarea name="body" required rows={3} maxLength={2000} placeholder="What happened? What did they say?" className={inputCls} />
              <label className="grid gap-1 text-xs font-medium">
                Next follow-up (optional)
                <input name="next_follow_up" type="date" className={inputCls} />
              </label>
              <button className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white">Log it</button>
            </form>
            <ol className="mt-5 grid gap-3">
              {((acts.data ?? []) as Activity[]).map((a) => (
                <li key={a.id} className="border-l-2 border-gold pl-3 text-sm">
                  <p className="text-xs text-muted">
                    <span className="font-semibold uppercase tracking-wide">{a.kind}</span> · {who(a.created_by)} · {new Date(a.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}
                  </p>
                  <p className="mt-0.5 whitespace-pre-line">{a.kind === "stage" ? a.body.split(" → ").map((x) => STAGE_LABELS[x] ?? x).join(" → ") : a.body}</p>
                </li>
              ))}
              {!acts.data?.length && <li className="text-sm text-muted">No activity yet.</li>}
            </ol>
          </section>

          <section className="rounded-2xl border border-line p-4">
            <h2 className="font-semibold">Tasks</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              {((tasks.data ?? []) as Task[]).map((t) => (
                <li key={t.id} className="flex items-start gap-2">
                  <form action={toggleTask}>
                    <input type="hidden" name="id" value={t.id} />
                    <input type="hidden" name="done" value={t.done ? "0" : "1"} />
                    <input type="hidden" name="back" value={back} />
                    <button aria-label={t.done ? "Mark as not done" : "Mark as done"} className={`mt-0.5 grid h-5 w-5 place-items-center rounded border ${t.done ? "border-ink bg-ink text-white" : "border-line"}`}>
                      {t.done ? "✓" : ""}
                    </button>
                  </form>
                  <span className={t.done ? "text-muted line-through" : ""}>
                    {t.title}
                    <span className="block text-xs text-muted">
                      {t.due_on ? `Due ${fmtDate(t.due_on)}` : "No due date"}
                      {full ? ` · ${who(t.assignee)}` : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <form action={addTask} className="mt-3 grid gap-2">
              <input type="hidden" name="contact_id" value={c.id} />
              <input type="hidden" name="back" value={back} />
              <input name="title" required maxLength={200} placeholder="e.g. Send profile link on WhatsApp" className={inputCls} />
              <div className="flex gap-2">
                <input name="due_on" type="date" className={inputCls} />
                {full && (
                  <select name="assignee" defaultValue={c.owner_id ?? user.id} className={inputCls}>
                    {staff.map((s) => (
                      <option key={s.user_id} value={s.user_id}>
                        {s.email}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <button className="rounded-xl border border-ink px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-white">Add task</button>
            </form>
          </section>

          {full && (
            <form action={deleteContact} className="text-sm">
              <input type="hidden" name="id" value={c.id} />
              <ConfirmButton message="Delete this contact and its history? This can't be undone.">Delete contact</ConfirmButton>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
