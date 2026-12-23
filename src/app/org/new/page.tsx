import Link from "next/link";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui";
import { getCities, getSports, isEsports } from "@/lib/data";
import { userClient } from "@/lib/supabase/clients";
import { OrgForm } from "../OrgForm";

export const metadata = { title: "Create your organisation's page", robots: { index: false } };

export default async function NewOrg() {
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/login?next=/org/new");
  const [sports, cities] = await Promise.all([getSports(), getCities()]);

  return (
    <Container className="max-w-3xl py-10">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">For academies, schools and clubs</p>
      <h1 className="mt-2 font-display text-4xl font-semibold">Create your organisation&apos;s page</h1>
      <p className="mt-3 text-muted">
        Free. Show who you are, list the coaches who work with you, and post coaching jobs. CoachKhoj checks every organisation before its
        page goes live, usually within two working days.
      </p>
      <ol className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
        {["Fill in your details and upload proof", "CoachKhoj verifies you", "Go live: add coaches, post jobs"].map((t, i) => (
          <li key={t} className="rounded-2xl border border-line p-4">
            <span className="font-display text-2xl font-semibold text-gold-deep">{i + 1}</span>
            <p className="mt-1">{t}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8">
        <OrgForm userId={data.user.id} sports={sports.map((s) => ({ id: s.id, name: s.name, esports: isEsports(s) }))} cities={cities} />
      </div>
      <p className="mt-6 text-xs text-muted">
        Already created one? <Link href="/org/manage" className="underline">Manage your organisation</Link>.
      </p>
    </Container>
  );
}
