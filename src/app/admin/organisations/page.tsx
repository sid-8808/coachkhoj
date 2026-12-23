import Link from "next/link";
import { EmptyState } from "@/components/ui";
import { requireModule } from "@/lib/access";
import { employmentLabel, orgTypeLabel, payLabel } from "@/lib/orgs";
import { StatusPill } from "@/app/org/StatusPill";
import { SaveButton } from "../ui";
import { decideJob, decideOrg } from "./actions";

export const metadata = { title: "Organisations & jobs" };

type Org = {
  id: string; slug: string; name: string; org_type: string; about: string | null; website_url: string | null; status: string;
  rep_name: string; rep_role: string; rep_email: string; rep_phone: string | null; proof_path: string | null; created_at: string; moderation_note: string | null;
};
type Job = { id: string; title: string; description: string; employment: string; pay_min: number | null; pay_max: number | null; pay_unit: string; status: string; created_at: string; org_name: string; org_slug: string };

export default async function OrgQueue() {
  const { sb } = await requireModule("jobs", "/admin/organisations");
  const [{ data: orgs }, { data: jobs }] = await Promise.all([
    sb.from("organisations").select("id,slug,name,org_type,about,website_url,status,rep_name,rep_role,rep_email,rep_phone,proof_path,created_at,moderation_note").order("created_at", { ascending: false }).limit(200),
    sb.rpc("jobs_queue"),
  ]);
  const os = (orgs ?? []) as Org[];
  const js = (jobs ?? []) as Job[];
  const pendingOrgs = os.filter((o) => o.status === "pending");
  const pendingJobs = js.filter((j) => j.status === "pending");
  // Short-lived links to proof documents (private bucket).
  const proofs = new Map<string, string>();
  await Promise.all(
    pendingOrgs.filter((o) => o.proof_path).map(async (o) => {
      const { data } = await sb.storage.from("org-proofs").createSignedUrl(o.proof_path!, 600);
      if (data?.signedUrl) proofs.set(o.id, data.signedUrl);
    }),
  );
  const domain = (e: string) => e.split("@")[1] ?? "";
  const webDomain = (u: string | null) => (u ? u.replace(/^https?:\/\/(www\.)?/i, "").split("/")[0] : "");

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Organisations & jobs</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Verify that the person represents the organisation: the proof should name the organisation, the email domain should match its
        website where it has one, and a quick call to a public number helps. Reject job posts that ask coaches for money or look vague.
      </p>

      <h2 className="mt-8 font-display text-xl font-semibold">Organisations waiting ({pendingOrgs.length})</h2>
      <div className="mt-3 grid gap-3">
        {pendingOrgs.length === 0 && <EmptyState title="Nothing to verify">New organisation pages appear here.</EmptyState>}
        {pendingOrgs.map((o) => {
          const match = o.website_url && webDomain(o.website_url) && domain(o.rep_email).endsWith(webDomain(o.website_url));
          return (
            <article key={o.id} className="rounded-2xl border border-gold bg-gold-soft/30 p-5 text-sm">
              <p className="font-display text-lg font-semibold">
                {o.name} <span className="font-sans text-sm font-normal text-muted">· {orgTypeLabel(o.org_type)}</span>
              </p>
              <dl className="mt-2 grid gap-1 sm:grid-cols-2">
                <div><dt className="inline text-muted">Representative: </dt><dd className="inline">{o.rep_name}, {o.rep_role}</dd></div>
                <div>
                  <dt className="inline text-muted">Email: </dt>
                  <dd className="inline">{o.rep_email} {o.website_url && <span className={match ? "" : "text-brand-red"}>({match ? "matches website" : "doesn't match website"})</span>}</dd>
                </div>
                {o.rep_phone && <div><dt className="inline text-muted">Phone: </dt><dd className="inline">{o.rep_phone}</dd></div>}
                {o.website_url && (
                  <div><dt className="inline text-muted">Website: </dt><dd className="inline"><a href={o.website_url} target="_blank" rel="noopener noreferrer" className="underline">{webDomain(o.website_url)}</a></dd></div>
                )}
              </dl>
              {o.about && <p className="mt-2 line-clamp-3 text-muted">{o.about}</p>}
              <p className="mt-2">
                {proofs.get(o.id) ? (
                  <a href={proofs.get(o.id)} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Open proof document</a>
                ) : (
                  <span className="text-brand-red">No proof uploaded</span>
                )}
              </p>
              <div className="mt-3 flex flex-wrap items-end gap-2">
                <form action={decideOrg}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="status" value="verified" />
                  <SaveButton>Verify</SaveButton>
                </form>
                <form action={decideOrg} className="flex flex-wrap items-end gap-2">
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="status" value="rejected" />
                  <input name="note" placeholder="Reason (shown to them)" maxLength={300} className="w-64 rounded-xl border border-line px-3 py-2 text-sm" />
                  <SaveButton danger>Reject</SaveButton>
                </form>
              </div>
            </article>
          );
        })}
      </div>

      <h2 className="mt-10 font-display text-xl font-semibold">Job posts waiting ({pendingJobs.length})</h2>
      <div className="mt-3 grid gap-3">
        {pendingJobs.length === 0 && <EmptyState title="No job posts to check">New job posts appear here.</EmptyState>}
        {pendingJobs.map((j) => (
          <article key={j.id} className="rounded-2xl border border-gold bg-gold-soft/30 p-5 text-sm">
            <p className="font-semibold">{j.title} <span className="font-normal text-muted">· {j.org_name}</span></p>
            <p className="text-xs text-muted">{employmentLabel(j.employment)} · {payLabel(j.pay_min, j.pay_max, j.pay_unit)}</p>
            <p className="mt-2 whitespace-pre-line">{j.description}</p>
            <div className="mt-3 flex flex-wrap items-end gap-2">
              <form action={decideJob}>
                <input type="hidden" name="id" value={j.id} />
                <input type="hidden" name="status" value="approved" />
                <SaveButton>Approve</SaveButton>
              </form>
              <form action={decideJob} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={j.id} />
                <input type="hidden" name="status" value="rejected" />
                <input name="note" placeholder="Reason (shown to them)" maxLength={300} className="w-64 rounded-xl border border-line px-3 py-2 text-sm" />
                <SaveButton danger>Reject</SaveButton>
              </form>
            </div>
          </article>
        ))}
      </div>

      <h2 className="mt-10 font-display text-xl font-semibold">All organisations</h2>
      <ul className="mt-3 divide-y divide-line rounded-2xl border border-line text-sm">
        {os.filter((o) => o.status !== "pending").map((o) => (
          <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
            <span>
              {o.status === "verified" ? <Link href={`/org/${o.slug}`} className="font-semibold underline" target="_blank">{o.name}</Link> : <strong>{o.name}</strong>}
              <span className="text-muted"> · {o.rep_email}</span>
            </span>
            <span className="flex items-center gap-3">
              <StatusPill status={o.status} />
              <form action={decideOrg}>
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="status" value={o.status === "verified" ? "suspended" : "verified"} />
                <button className="text-xs underline">{o.status === "verified" ? "Suspend" : "Verify"}</button>
              </form>
            </span>
          </li>
        ))}
        {os.filter((o) => o.status !== "pending").length === 0 && <li className="p-3 text-muted">None yet.</li>}
      </ul>
    </div>
  );
}
