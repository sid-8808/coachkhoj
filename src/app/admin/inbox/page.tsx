import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { markHandled } from "../actions";

export const metadata = { title: "Inbox" };

function Done({ id, table, undo }: { id: string; table: string; undo: boolean }) {
  return (
    <form action={markHandled}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="table" value={table} />
      {undo && <input type="hidden" name="undo" value="true" />}
      <button className={`rounded-xl px-3 py-1.5 text-sm ${undo ? "border border-line" : "border border-ink font-semibold"}`}>{undo ? "Mark as open" : "Mark handled"}</button>
    </form>
  );
}

function Tab({ k, label, tab, showDone }: { k: string; label: string; tab: string; showDone: boolean }) {
  return (
    <Link href={`/admin/inbox?tab=${k}${showDone ? "&done=1" : ""}`} className={`rounded-full px-4 py-2 text-sm ${tab === k ? "bg-ink text-white" : "border border-line"}`}>
      {label}
    </Link>
  );
}

const fmt = (d: string) => new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default async function Inbox({ searchParams }: PageProps<"/admin/inbox">) {
  const sp = await searchParams;
  const tab = sp.tab === "nominations" || sp.tab === "removals" ? sp.tab : "messages";
  const showDone = sp.done === "1";
  const { sb } = await requireAdmin("inbox");


  let items: { id: string; title: string; meta: string; body: string; reply?: string; done: boolean }[] = [];
  let table = "contact_messages";
  if (tab === "messages") {
    let q = sb.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100);
    q = showDone ? q.not("handled_at", "is", null) : q.is("handled_at", null);
    const { data } = await q;
    items = (data ?? []).map((m) => ({ id: m.id, title: m.name, meta: `${m.email} · ${fmt(m.created_at)}`, body: m.message, reply: m.email, done: !!m.handled_at }));
  } else if (tab === "nominations") {
    table = "nominations";
    let q = sb.from("nominations").select("*").order("created_at", { ascending: false }).limit(100);
    q = showDone ? q.not("handled_at", "is", null) : q.is("handled_at", null);
    const { data } = await q;
    items = (data ?? []).map((n) => ({
      id: n.id, title: `${n.coach_name} (${[n.sport, n.city].filter(Boolean).join(", ")})`,
      meta: `from ${n.nominator_email} · ${fmt(n.created_at)}${n.public_link ? ` · ${n.public_link}` : ""}`, body: n.reason, reply: n.nominator_email, done: !!n.handled_at,
    }));
  } else {
    table = "removal_requests";
    let q = sb.from("removal_requests").select("*").order("created_at", { ascending: false }).limit(100);
    q = showDone ? q.neq("status", "open") : q.eq("status", "open");
    const { data } = await q;
    items = (data ?? []).map((r) => ({ id: r.id, title: `${r.name}: ${r.page_url}`, meta: `${r.email} · ${fmt(r.created_at)}`, body: r.reason, reply: r.email, done: r.status !== "open" }));
  }

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl font-semibold">Inbox</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        <Tab k="messages" label="Contact messages" tab={tab} showDone={showDone} />
        <Tab k="nominations" label="Nominations" tab={tab} showDone={showDone} />
        <Tab k="removals" label="Removal requests" tab={tab} showDone={showDone} />
        <Link href={`/admin/inbox?tab=${tab}${showDone ? "" : "&done=1"}`} className="ml-auto self-center text-sm underline">{showDone ? "Show open" : "Show handled"}</Link>
      </div>
      {tab === "removals" && <p className="mt-3 text-xs text-muted">These are personal-data requests. Correct or hide the page (Coach profiles → Hide), reply to the person, then mark handled.</p>}
      <ul className="mt-4 space-y-3">
        {items.map((m) => (
          <li key={m.id} className="rounded-2xl border border-line p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{m.title}</p>
                <p className="text-xs text-muted">{m.meta}</p>
              </div>
              <div className="flex gap-2">
                {m.reply && <a href={`mailto:${m.reply}`} className="rounded-xl border border-line px-3 py-1.5 text-sm hover:border-ink">Reply by email</a>}
                <Done id={m.id} table={table} undo={m.done} />
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm">{m.body}</p>
          </li>
        ))}
        {!items.length && <li className="rounded-2xl bg-surface p-6 text-sm">{showDone ? "Nothing handled yet." : "All clear."}</li>}
      </ul>
    </div>
  );
}
