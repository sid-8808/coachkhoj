import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileEditor } from "./ProfileEditor";
import { deleteAccount } from "./actions";
import { getCities, getSports } from "@/lib/data";
import { type Visibility } from "@/lib/consent";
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
  const [{ data: priv }, { data: consents }] = await Promise.all([
    coach
      ? sb.from("coach_private").select("contact_email,contact_phone,email_visibility,phone_visibility").eq("coach_id", coach.id).maybeSingle()
      : Promise.resolve({ data: null }),
    sb.from("my_consents").select("purpose,granted,created_at"),
  ]);
  const consentMap = new Map((consents ?? []).map((c) => [c.purpose as string, c]));
  const hasBaseConsent = Boolean(consentMap.get("terms_privacy")?.granted && consentMap.get("age_18_plus")?.granted);
  const { count: newEnquiries } = coach
    ? await sb.from("enquiries").select("id", { count: "exact", head: true }).eq("coach_id", coach.id).eq("status", "new")
    : { count: 0 };

  return (
    <div>
      {sp.delete_error && (
        <p role="alert" className="mb-6 rounded-2xl bg-surface p-4 text-sm">
          We could not delete your account. Please try again or write to our grievance officer.
        </p>
      )}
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
        contact={{
          email: priv?.contact_email ?? auth.user.email ?? "",
          phone: priv?.contact_phone ?? "",
          emailVisibility: (priv?.email_visibility as Visibility) ?? "hidden",
          phoneVisibility: (priv?.phone_visibility as Visibility) ?? "hidden",
        }}
        needsBaseConsent={!hasBaseConsent}
        sports={sports.map((s) => ({ id: s.id, name: s.name }))}
        cities={cities.map((c) => ({ id: c.id, name: c.name, state: c.state }))}
      />

      <section className="mt-16 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line p-5 text-sm">
          <h2 className="font-display text-xl font-semibold">Your consents</h2>
          <p className="mt-1 text-muted">Change any of these in the form above. Every change is recorded with the date.</p>
          <ul className="mt-3 space-y-1.5">
            {[...consentMap.values()].map((c) => (
              <li key={c.purpose as string} className="flex justify-between gap-3">
                <span>{CONSENT_LABELS[c.purpose as string] ?? (c.purpose as string)}</span>
                <span className={c.granted ? "font-semibold" : "text-muted"}>
                  {c.granted ? "Given" : "Withdrawn"} · {new Date(c.created_at as string).toLocaleDateString("en-IN")}
                </span>
              </li>
            ))}
            {consentMap.size === 0 && <li className="text-muted">None recorded yet.</li>}
          </ul>
        </div>
        <div className="rounded-2xl border border-line p-5 text-sm">
          <h2 className="font-display text-xl font-semibold">Your data</h2>
          <p className="mt-1 text-muted">Download a copy of everything CoachKhoj holds about you, or erase your account.</p>
          <a href="/dashboard/export" download className="mt-3 inline-block rounded-xl border border-line px-4 py-2 font-semibold hover:border-ink">
            Download my data (JSON)
          </a>
          <details className="mt-4">
            <summary className="cursor-pointer font-semibold text-brand-red">Delete my account</summary>
            <form action={deleteAccount} className="mt-3 grid max-w-sm gap-3">
              <p className="text-muted">
                This permanently deletes your login, profile, photos, contact details and enquiries. Type DELETE to confirm.
              </p>
              <input name="confirm" className="rounded-xl border border-line px-3 py-2" aria-label="Type DELETE to confirm" />
              <button className="rounded-xl border border-brand-red px-4 py-2 font-semibold text-brand-red">Delete permanently</button>
            </form>
          </details>
        </div>
      </section>
    </div>
  );
}

const CONSENT_LABELS: Record<string, string> = {
  age_18_plus: "I am 18 or older",
  terms_privacy: "Terms and Privacy Policy",
  publish_profile: "Publish my profile",
  featured: "Feature me as Coach of the Day",
  email_after_enquiry: "Share my email with enquirers",
  email_public: "Show my email publicly",
  phone_after_enquiry: "Share my phone with enquirers",
  phone_public: "Show my phone publicly",
};
