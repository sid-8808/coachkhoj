import Link from "next/link";
import { redirect } from "next/navigation";
import { getOpenJobs, getVerifiedOrgs } from "@/lib/data";
import { employmentLabel, payLabel } from "@/lib/orgs";
import { userClient } from "@/lib/supabase/clients";
import { coachOrgAction, withdrawApplication } from "./actions";

export const metadata = { title: "Jobs & academies" };

type L = { org_id: string; slug: string; name: string; status: string; role: string | null; org_ok: boolean; coach_ok: boolean };
type A = { id: string; job_id: string; title: string; org_name: string; org_slug: string; job_status: string; created_at: string };

export default async function CoachJobs() {
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect("/login?next=/dashboard/jobs");
  const [{ data: links }, { data: apps }, orgs, jobs] = await Promise.all([sb.rpc("my_org_links"), sb.rpc("my_applications"), getVerifiedOrgs(), getOpenJobs()]);
  const ls = (links ?? []) as L[];
  const as = (apps ?? []) as A[];
  const invites = ls.filter((l) => l.org_ok && !l.coach_ok);
  const linked = new Set(ls.map((l) => l.org_id));
  const applied = new Set(as.map((a) => a.job_id));
  const btn = "rounded-xl px-3 py-1.5 text-xs font-semibold";

  return (
    <div className="space-y-10">
      {invites.length > 0 && (
        <section className="rounded-3xl border border-gold bg-gold-soft/40 p-6">
          <h2 className="font-display text-xl font-semibold">Invitations</h2>
          <ul className="mt-3 space-y-2">
            {invites.map((l) => (
              <li key={l.org_id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 text-sm">
                <span>
                  <Link href={`/org/${l.slug}`} className="font-semibold underline" target="_blank">
                    {l.name}
                  </Link>{" "}
                  says you coach there{l.role ? ` as ${l.role}` : ""}.
                </span>
                <span className="flex gap-2">
                  <form action={coachOrgAction}>
                    <input type="hidden" name="org_id" value={l.org_id} />
                    <input type="hidden" name="act" value="confirm" />
                    <button className={`${btn} bg-gold`}>Yes, confirm</button>
                  </form>
                  <form action={coachOrgAction}>
                    <input type="hidden" name="org_id" value={l.org_id} />
                    <input type="hidden" name="act" value="remove" />
                    <button className={`${btn} border border-line`}>Not me</button>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="font-display text-2xl font-semibold">Where you coach</h2>
        <p className="mt-1 text-sm text-muted">Academies, schools and clubs on CoachKhoj that list you. Shown on your profile once both sides confirm.</p>
        {ls.filter((l) => l.coach_ok).length > 0 && (
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
            {ls
              .filter((l) => l.coach_ok)
              .map((l) => (
                <li key={l.org_id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                  <span>
                    <Link href={`/org/${l.slug}`} className="font-semibold underline" target="_blank">
                      {l.name}
                    </Link>
                    <span className="block text-xs text-muted">{l.org_ok ? "Confirmed · on your profile" : `Waiting for ${l.name} to confirm`}</span>
                  </span>
                  <form action={coachOrgAction}>
                    <input type="hidden" name="org_id" value={l.org_id} />
                    <input type="hidden" name="act" value="remove" />
                    <button className={`${btn} border border-line`}>Remove</button>
                  </form>
                </li>
              ))}
          </ul>
        )}
        {orgs.filter((o) => !linked.has(o.id)).length > 0 ? (
          <details className="mt-4 rounded-2xl border border-line p-4 text-sm">
            <summary className="cursor-pointer font-semibold">Add an organisation you coach at</summary>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {orgs.map((o) => (
                <li key={o.slug} className="flex items-center justify-between gap-2 rounded-xl border border-line p-3">
                  <span>
                    {o.name}
                    {o.city ? <span className="text-muted"> · {o.city}</span> : null}
                  </span>
                  <OrgRequest id={o.id} links={ls} />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">Not listed? Ask your academy to create its free page at coachkhoj.com/org/new.</p>
          </details>
        ) : (
          <p className="mt-4 text-sm text-muted">No verified organisations yet. Ask your academy to create its free page at coachkhoj.com/org/new.</p>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold">Your applications</h2>
        {as.length ? (
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
            {as.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <span>
                  <Link href={`/jobs/${a.job_id}`} className="font-semibold underline">
                    {a.title}
                  </Link>{" "}
                  at {a.org_name}
                  <span className="block text-xs text-muted">
                    Applied {new Date(a.created_at).toLocaleDateString("en-IN")}
                    {a.job_status !== "approved" ? " · job now closed" : ""}
                  </span>
                </span>
                <form action={withdrawApplication}>
                  <input type="hidden" name="id" value={a.id} />
                  <button className={`${btn} border border-line`}>Withdraw</button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">You haven&apos;t applied for any jobs yet.</p>
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold">Open coaching jobs</h2>
          <Link href="/jobs" className="text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4">
            See all
          </Link>
        </div>
        {jobs.length ? (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {jobs.slice(0, 6).map((j) => (
              <li key={j.id}>
                <Link href={`/jobs/${j.id}`} className="block h-full rounded-2xl border border-line p-4 hover:border-ink">
                  <span className="block font-semibold">{j.title}</span>
                  <span className="text-sm text-muted">{j.org_name}</span>
                  <span className="mt-1 block text-xs">
                    {employmentLabel(j.employment)} · {payLabel(j.pay_min, j.pay_max, j.pay_unit)}
                    {applied.has(j.id) ? " · Applied" : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">No open jobs right now. New ones appear here.</p>
        )}
      </section>
    </div>
  );
}

function OrgRequest({ id, links }: { id: string; links: L[] }) {
  const l = links.find((x) => x.org_id === id);
  if (l) return <span className="text-xs text-muted">{l.org_ok && l.coach_ok ? "Listed" : "Requested"}</span>;
  return (
    <form action={coachOrgAction}>
      <input type="hidden" name="org_id" value={id} />
      <input type="hidden" name="act" value="request" />
      <button className="rounded-xl bg-gold px-3 py-1.5 text-xs font-semibold">I coach here</button>
    </form>
  );
}
