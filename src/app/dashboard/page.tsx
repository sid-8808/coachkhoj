import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileEditor } from "./ProfileEditor";
import { deleteProfile } from "./actions";
import { getCities, getSports } from "@/lib/data";
import { userClient } from "@/lib/supabase/clients";

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect("/login?next=/dashboard");
  const sp = await searchParams;

  const [{ data: coach }, sports, cities] = await Promise.all([
    sb.from("coaches").select("*").eq("user_id", auth.user.id).maybeSingle(),
    getSports(),
    getCities(),
  ]);
  const { data: priv } = coach
    ? await sb.from("coach_private").select("contact_email,contact_phone").eq("coach_id", coach.id).maybeSingle()
    : { data: null };
  const { count: newEnquiries } = coach
    ? await sb.from("enquiries").select("id", { count: "exact", head: true }).eq("coach_id", coach.id).eq("status", "new")
    : { count: 0 };

  return (
    <div>
      {sp.deleted && <p className="mb-6 rounded-2xl bg-surface p-4 text-sm">Your profile and photos were deleted.</p>}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold">{coach ? "Your coach profile" : "Create your coach profile"}</h1>
          <p className="mt-1 text-muted">
            {coach?.status === "published" ? (
              <>
                Live at{" "}
                <Link className="underline" href={`/coach/${coach.slug}`}>
                  coachkhoj.com/coach/{coach.slug}
                </Link>
              </>
            ) : (
              "Only you can see this until you press Publish."
            )}
          </p>
        </div>
        {coach && (
          <Link href="/dashboard/enquiries" className="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white">
            {newEnquiries ? `${newEnquiries} new enquir${newEnquiries === 1 ? "y" : "ies"}` : "Enquiries"}
          </Link>
        )}
      </div>

      {coach?.status === "suspended" && (
        <p role="alert" className="mb-6 rounded-2xl border border-brand-red/30 bg-brand-red/5 p-4 text-sm">
          This profile is suspended and hidden from the public. Contact us if you think this is a mistake.
        </p>
      )}

      <ProfileEditor
        userId={auth.user.id}
        coach={coach}
        contact={{ email: priv?.contact_email ?? auth.user.email ?? "", phone: priv?.contact_phone ?? "" }}
        sports={sports.map((s) => ({ id: s.id, name: s.name }))}
        cities={cities.map((c) => ({ id: c.id, name: c.name, state: c.state }))}
      />

      {coach && (
        <details className="mt-16 rounded-2xl border border-line p-5">
          <summary className="cursor-pointer text-sm font-semibold">Delete my profile</summary>
          <form action={deleteProfile} className="mt-4 grid max-w-sm gap-3 text-sm">
            <p className="text-muted">This permanently deletes your profile, photos and enquiries. Type DELETE to confirm.</p>
            <input name="confirm" className="rounded-xl border border-line px-3 py-2" aria-label="Type DELETE to confirm" />
            <button className="rounded-xl border border-brand-red px-4 py-2 font-semibold text-brand-red">Delete permanently</button>
          </form>
        </details>
      )}
    </div>
  );
}
