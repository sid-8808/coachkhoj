import Link from "next/link";
import { fmtDate, requireCrm, todayIST, type Staff } from "@/lib/crm";
import { addTask, toggleTask } from "../actions";
import { CrmNav } from "../CrmNav";
import { inputCls } from "../../ui";

export const metadata = { title: "CRM tasks" };

type Task = { id: string; title: string; due_on: string | null; done: boolean; assignee: string | null; contact_id: string | null; crm_contacts: { name: string } | null };

export default async function Tasks({ searchParams }: PageProps<"/admin/crm/tasks">) {
  const sp = await searchParams;
  const { sb, full, user } = await requireCrm("/admin/crm/tasks");
  const mine = !full || sp.who !== "all";
  const showDone = sp.done === "1";
  const overdue = sp.overdue === "1";
  let q = sb.from("crm_tasks").select("id,title,due_on,done,assignee,contact_id,crm_contacts(name)").order("done").order("due_on", { nullsFirst: false }).limit(200);
  if (mine) q = q.eq("assignee", user.id);
  if (!showDone) q = q.eq("done", false);
  if (overdue) q = q.lt("due_on", todayIST());
  const [{ data }, staffRes] = await Promise.all([q, full ? sb.rpc("crm_staff") : Promise.resolve({ data: [] })]);
  const tasks = (data ?? []) as unknown as Task[];
  const staff = (staffRes.data ?? []) as Staff[];
  const who = (u: string | null) => (u === user.id ? "You" : (staff.find((s) => s.user_id === u)?.email ?? "–"));
  const today = todayIST();
  const back = `/admin/crm/tasks?${new URLSearchParams(Object.entries({ who: mine ? "" : "all", done: showDone ? "1" : "", overdue: overdue ? "1" : "" }).filter(([, v]) => v))}`;

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl font-semibold">{full ? "Tasks" : "My tasks"}</h1>
      <div className="mt-6">
        <CrmNav active="tasks" full={full} />
      </div>
      <p className="mb-4 flex flex-wrap gap-3 text-sm">
        {full && (
          <>
            <Link href="/admin/crm/tasks" className={mine ? "font-semibold" : "underline"}>
              Mine
            </Link>
            <Link href="/admin/crm/tasks?who=all" className={!mine ? "font-semibold" : "underline"}>
              Everyone&apos;s
            </Link>
            <span className="text-line">|</span>
          </>
        )}
        <Link href={showDone ? back.replace(/done=1&?/, "") : `${back}${back.endsWith("?") ? "" : "&"}done=1`} className="underline">
          {showDone ? "Hide done" : "Show done"}
        </Link>
        {overdue && (
          <Link href="/admin/crm/tasks" className="underline">
            Clear “overdue” filter
          </Link>
        )}
      </p>

      <form action={addTask} className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-line p-3">
        <input type="hidden" name="back" value={back} />
        <input name="title" required maxLength={200} placeholder="New task (not linked to a contact)" className={`${inputCls} min-w-[220px] flex-1`} />
        <input name="due_on" type="date" className={`${inputCls} w-auto`} />
        {full && (
          <select name="assignee" defaultValue={user.id} className={`${inputCls} w-auto`}>
            {staff.map((s) => (
              <option key={s.user_id} value={s.user_id}>
                {s.email}
              </option>
            ))}
          </select>
        )}
        <button className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white">Add</button>
      </form>

      <ul className="grid gap-2">
        {tasks.map((t) => (
          <li key={t.id} className="flex items-start gap-3 rounded-xl border border-line p-3 text-sm">
            <form action={toggleTask}>
              <input type="hidden" name="id" value={t.id} />
              <input type="hidden" name="done" value={t.done ? "0" : "1"} />
              <input type="hidden" name="back" value={back} />
              <button aria-label={t.done ? "Mark as not done" : "Mark as done"} className={`mt-0.5 grid h-5 w-5 place-items-center rounded border ${t.done ? "border-ink bg-ink text-white" : "border-line"}`}>
                {t.done ? "✓" : ""}
              </button>
            </form>
            <span className="flex-1">
              <span className={t.done ? "text-muted line-through" : "font-medium"}>{t.title}</span>
              <span className="block text-xs text-muted">
                {t.contact_id && t.crm_contacts ? (
                  <Link href={`/admin/crm/contacts/${t.contact_id}`} className="underline">
                    {t.crm_contacts.name}
                  </Link>
                ) : (
                  "General"
                )}
                {full ? ` · ${who(t.assignee)}` : ""}
              </span>
            </span>
            <span className={`text-xs ${!t.done && t.due_on && t.due_on < today ? "font-semibold text-brand-red" : "text-muted"}`}>{t.due_on ? fmtDate(t.due_on) : "No date"}</span>
          </li>
        ))}
        {!tasks.length && <li className="rounded-xl bg-surface p-4 text-sm text-muted">No tasks here.</li>}
      </ul>
    </div>
  );
}
