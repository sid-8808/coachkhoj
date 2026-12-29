import Link from "next/link";
import { PIPELINES, STAGE_LABELS, requireCrm, type Pipeline } from "@/lib/crm";
import { CrmNav } from "./CrmNav";

export const metadata = { title: "CRM" };

type Dash = {
  stages: Record<string, number>;
  due: number;
  unassigned: number | null;
  my_open_tasks: number;
  overdue_tasks: number;
  activity_7d: number;
  site: null | Record<"coaches" | "claimed" | "claims_30d" | "enquiries_30d" | "views_30d" | "jobs_open" | "orgs_verified" | "orgs_pending" | "messages_open" | "users", number>;
};

export default async function CrmHome() {
  const { sb, full } = await requireCrm();
  const { data } = await sb.rpc("crm_dashboard");
  const d = data as Dash | null;
  const n = (p: string, st: string) => d?.stages[`${p}:${st}`] ?? 0;

  const cards: [string, number, string, string?][] = [
    ["Follow-ups due", d?.due ?? 0, "/admin/crm/contacts?due=1", (d?.due ?? 0) > 0 ? "urgent" : undefined],
    [full ? "Open tasks (mine)" : "My open tasks", d?.my_open_tasks ?? 0, "/admin/crm/tasks"],
    ["Overdue tasks", d?.overdue_tasks ?? 0, "/admin/crm/tasks?overdue=1", (d?.overdue_tasks ?? 0) > 0 ? "urgent" : undefined],
    [full ? "Activities, last 7 days" : "My activities, last 7 days", d?.activity_7d ?? 0, "/admin/crm/contacts?sort=recent"],
  ];
  if (full) cards.push(["Unassigned new records", d?.unassigned ?? 0, "/admin/crm/contacts?owner=none"]);

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">CRM</h1>
      <p className="mt-2 text-sm text-muted">
        {full ? "Everything in one place: coach outreach, leads, partners and sponsors." : "Your assigned contacts and tasks. Ask an admin if you need more."}
      </p>
      <div className="mt-6">
        <CrmNav active="dashboard" full={full} />
      </div>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.map(([label, value, href, tone]) => (
          <Link key={label} href={href} className={`rounded-2xl border p-4 hover:border-ink ${tone ? "border-brand-red" : "border-line"}`}>
            <p className="text-xs text-muted">{label}</p>
            <p className={`mt-1 font-display text-3xl font-semibold ${tone ? "text-brand-red" : ""}`}>{value}</p>
          </Link>
        ))}
      </section>

      <section className="mt-8 grid gap-4 lg:grid-cols-3">
        {(Object.keys(PIPELINES) as Pipeline[]).map((p) => {
          const total = PIPELINES[p].stages.reduce((a, st) => a + n(p, st), 0);
          return (
            <div key={p} className="rounded-2xl border border-line p-5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-semibold">{PIPELINES[p].label}</h2>
                <Link href={`/admin/crm/contacts?pipeline=${p}`} className="text-sm text-muted underline">
                  {total} total
                </Link>
              </div>
              <p className="mt-1 text-xs text-muted">{PIPELINES[p].hint}</p>
              <ul className="mt-4 grid gap-2">
                {PIPELINES[p].stages.map((st) => {
                  const v = n(p, st);
                  const pct = total ? Math.round((v / total) * 100) : 0;
                  return (
                    <li key={st}>
                      <Link href={`/admin/crm/contacts?pipeline=${p}&stage=${st}`} className="grid grid-cols-[1fr_auto] items-center gap-2 text-sm hover:underline">
                        <span>{STAGE_LABELS[st]}</span>
                        <span className="font-semibold tabular-nums">{v}</span>
                        <span className="col-span-2 h-1.5 rounded-full bg-surface">
                          <span className="block h-1.5 rounded-full bg-gold" style={{ width: `${pct}%` }} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </section>

      {full && d?.site && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-semibold">Website at a glance</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
            {(
              [
                ["Published coaches", d.site.coaches],
                ["Claimed profiles", d.site.claimed],
                ["Claim requests (30 days)", d.site.claims_30d],
                ["Parent enquiries (30 days)", d.site.enquiries_30d],
                ["Profile views (30 days)", d.site.views_30d],
                ["Open jobs", d.site.jobs_open],
                ["Verified organisations", d.site.orgs_verified],
                ["Organisations to verify", d.site.orgs_pending],
                ["Unanswered messages", d.site.messages_open],
                ["Signed-up users", d.site.users],
              ] as [string, number][]
            ).map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-surface p-4">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="mt-1 font-display text-2xl font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted">
            The claim rate is the number to watch: {d.site.coaches ? Math.round((d.site.claimed / d.site.coaches) * 100) : 0}% of listed coaches run their own profile.
          </p>
        </section>
      )}
    </div>
  );
}
