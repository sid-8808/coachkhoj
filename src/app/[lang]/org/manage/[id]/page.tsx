import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/ui";
import { getCities, getSports, isEsports } from "@/lib/data";
import { employmentLabel, payLabel } from "@/lib/orgs";
import { userClient } from "@/lib/supabase/clients";
import { closeJob, orgLinkAction } from "../../actions";
import { OrgForm, type OrgRow } from "../../OrgForm";
import { StatusPill } from "../../StatusPill";
import { InviteCoach, JobForm } from "./forms";

export const metadata = { title: "Manage organisation", robots: { index: false } };

type Link_ = { coach_id: string; slug: string; full_name: string; role: string | null; org_ok: boolean; coach_ok: boolean };
type Job = { id: string; title: string; employment: string; pay_min: number | null; pay_max: number | null; pay_unit: string; status: string; moderation_note: string | null; expires_at: string };
type App = { id: string; job_id: string; message: string | null; share_phone: string | null; share_email: string | null; created_at: string; slug: string; full_name: string };

export default async function ManageOrg({ params, searchParams }: PageProps<"/[lang]/org/manage/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect(`/login?next=/org/manage/${id}`);

  const { data: org } = await sb.from("organisations").select("*").eq("id", id).maybeSingle();
  if (!org) notFound();
  const [sports, cities, { data: links }, { data: jobs }, { data: apps }] = await Promise.all([
    getSports(),
    getCities(),
    sb.rpc("org_links", { p_org: id }),
    sb.from("jobs").select("id,title,employment,pay_min,pay_max,pay_unit,status,moderation_note,expires_at").eq("org_id", id).order("created_at", { ascending: false }),
    sb.rpc("org_applications", { p_org: id }),
  ]);
  const ls = (links ?? []) as unknown as Link_[];
  const js = (jobs ?? []) as Job[];
  const as = (apps ?? []) as unknown as App[];
  const verified = org.status === "verified";
  const sportOpts = sports.map((s) => ({ id: s.id, name: s.name, esports: isEsports(s) }));

  return (
    <Container className="max-w-4xl py-10">
      <Link href="/org/manage" className="text-sm text-muted underline">
        Your organisations
      </Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-semibold">{org.name}</h1>
        <StatusPill status={org.status} />
      </div>
      {sp.created && (
        <p className="mt-4 rounded-2xl bg-gold-soft p-4 text-sm">
          Submitted. CoachKhoj will check your details, usually within two working days. You can keep editing meanwhile.
        </p>
      )}
      {org.status === "pending" && !sp.created && <p className="mt-3 text-sm text-muted">Waiting for CoachKhoj to verify. Your page isn&apos;t public yet and can&apos;t post jobs.</p>}
      {org.status === "rejected" && (
        <p className="mt-3 rounded-2xl border border-brand-red p-4 text-sm">
          Not approved{org.moderation_note ? `: ${org.moderation_note}` : ""}. Update the details or proof below and save to send it again.
        </p>
      )}
      {verified && (
        <p className="mt-3 text-sm">
          Live at{" "}
          <Link href={`/org/${org.slug}`} className="font-semibold underline">
            coachkhoj.com/org/{org.slug}
          </Link>
        </p>
      )}

      <nav className="mt-6 flex flex-wrap gap-2 text-sm">
        {[["#jobs", "Jobs"], ["#applicants", `Applicants (${as.length})`], ["#coaches", "Coaches"], ["#details", "Page details"]].map(([h, l]) => (
          <a key={h} href={h} className="rounded-full border border-line px-3 py-1.5 hover:border-ink">
            {l}
          </a>
        ))}
      </nav>

      <section id="jobs" className="mt-10 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">Coaching jobs</h2>
        {verified ? (
          <div className="mt-4 rounded-3xl border border-line p-6">
            <h3 className="font-semibold">Post a job</h3>
            <JobForm orgId={org.id} sports={sportOpts} cities={cities} defaultCity={org.city_id} />
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted">You can post jobs once CoachKhoj has verified your organisation.</p>
        )}
        {js.length > 0 && (
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
            {js.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <span>
                  <span className="block font-semibold">{j.title}</span>
                  <span className="text-xs text-muted">
                    {employmentLabel(j.employment)} · {payLabel(j.pay_min, j.pay_max, j.pay_unit)} · until {new Date(j.expires_at).toLocaleDateString("en-IN")}
                  </span>
                  {j.status === "rejected" && j.moderation_note && <span className="block text-xs text-brand-red">Not approved: {j.moderation_note}</span>}
                </span>
                <span className="flex items-center gap-3">
                  <StatusPill status={j.status === "pending" ? "pending" : j.status} />
                  {j.status !== "closed" && (
                    <form action={closeJob}>
                      <input type="hidden" name="id" value={j.id} />
                      <input type="hidden" name="org_id" value={org.id} />
                      <button className="text-xs underline">Close</button>
                    </form>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="applicants" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">Applicants</h2>
        {as.length ? (
          <ul className="mt-4 space-y-3">
            {as.map((a) => (
              <li key={a.id} className="rounded-2xl border border-line p-4 text-sm">
                <p>
                  <Link href={`/coach/${a.slug}`} target="_blank" className="font-semibold underline">
                    {a.full_name}
                  </Link>{" "}
                  applied for <strong>{js.find((j) => j.id === a.job_id)?.title}</strong> ·{" "}
                  <span className="text-muted">{new Date(a.created_at).toLocaleDateString("en-IN")}</span>
                </p>
                {a.message && <p className="mt-2 whitespace-pre-line">{a.message}</p>}
                <p className="mt-2 flex flex-wrap gap-3">
                  {a.share_phone && (
                    <a href={`tel:${a.share_phone}`} className="font-semibold underline">
                      {a.share_phone}
                    </a>
                  )}
                  {a.share_email && (
                    <a href={`mailto:${a.share_email}`} className="font-semibold underline">
                      {a.share_email}
                    </a>
                  )}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">No applications yet.</p>
        )}
        <p className="mt-2 text-xs text-muted">Use applicants&apos; details only for this hiring. We delete applications after 12 months.</p>
      </section>

      <section id="coaches" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">Coaches at {org.name}</h2>
        <p className="mt-1 text-sm text-muted">A coach shows on your page once you both confirm.</p>
        <div className="mt-4 rounded-3xl border border-line p-6">
          <InviteCoach orgId={org.id} />
        </div>
        {ls.length > 0 && (
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
            {ls.map((l) => (
              <li key={l.coach_id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <span>
                  <Link href={`/coach/${l.slug}`} target="_blank" className="font-semibold underline">
                    {l.full_name}
                  </Link>
                  {l.role ? <span className="text-muted"> · {l.role}</span> : null}
                  <span className="block text-xs text-muted">
                    {l.org_ok && l.coach_ok ? "Confirmed by both · shown on your page" : l.org_ok ? "Waiting for the coach to confirm" : "Coach asked to be listed · confirm?"}
                  </span>
                </span>
                <span className="flex gap-2">
                  {!l.org_ok && (
                    <form action={orgLinkAction}>
                      <input type="hidden" name="org_id" value={org.id} />
                      <input type="hidden" name="coach_id" value={l.coach_id} />
                      <input type="hidden" name="act" value="confirm" />
                      <button className="rounded-xl bg-gold px-3 py-1.5 text-xs font-semibold">Confirm</button>
                    </form>
                  )}
                  <form action={orgLinkAction}>
                    <input type="hidden" name="org_id" value={org.id} />
                    <input type="hidden" name="coach_id" value={l.coach_id} />
                    <input type="hidden" name="act" value="remove" />
                    <button className="rounded-xl border border-line px-3 py-1.5 text-xs">Remove</button>
                  </form>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="details" className="mt-12 scroll-mt-24">
        <h2 className="mb-4 font-display text-2xl font-semibold">Page details</h2>
        <OrgForm userId={auth.user.id} org={org as OrgRow} sports={sportOpts} cities={cities} />
      </section>
    </Container>
  );
}
