import Link from "next/link";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui";
import { orgTypeLabel } from "@/lib/orgs";
import { userClient } from "@/lib/supabase/clients";
import { StatusPill } from "../StatusPill";

export const metadata = { title: "Your organisations", robots: { index: false } };

export default async function ManageOrgs() {
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/login?next=/org/manage");
  const { data: rows } = await sb
    .from("org_members")
    .select("org:organisations(id,slug,name,org_type,status)")
    .eq("user_id", data.user.id);
  const orgs = ((rows ?? []) as unknown as { org: { id: string; slug: string; name: string; org_type: string; status: string } | null }[])
    .map((r) => r.org)
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  return (
    <Container className="max-w-3xl py-10">
      <h1 className="font-display text-4xl font-semibold">Your organisations</h1>
      {orgs.length ? (
        <ul className="mt-6 space-y-3">
          {orgs.map((o) => (
            <li key={o.id}>
              <Link href={`/org/manage/${o.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-line p-4 hover:border-ink">
                <span>
                  <span className="block font-semibold">{o.name}</span>
                  <span className="text-xs text-muted">{orgTypeLabel(o.org_type)}</span>
                </span>
                <StatusPill status={o.status} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-muted">You haven&apos;t created an organisation page yet.</p>
      )}
      <Link href="/org/new" className="mt-6 inline-block rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">
        Create an organisation page
      </Link>
    </Container>
  );
}
