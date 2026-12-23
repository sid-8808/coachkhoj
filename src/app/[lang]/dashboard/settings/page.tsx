import { redirect } from "next/navigation";
import { deleteAccount } from "../actions";
import { userClient } from "@/lib/supabase/clients";

export const metadata = { title: "Privacy and account" };

export default async function SettingsPage({ searchParams }: PageProps<"/[lang]/dashboard/settings">) {
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect("/login?next=/dashboard/settings");
  const sp = await searchParams;
  const { data: consents } = await sb.from("my_consents").select("purpose,granted,created_at");
  const consentMap = new Map((consents ?? []).map((c) => [c.purpose as string, c]));

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">Privacy and account</h1>
      <p className="mb-8 mt-1 text-muted">Signed in as {auth.user.email}.</p>
      {sp.delete_error && (
        <p role="alert" className="mb-6 rounded-2xl bg-surface p-4 text-sm">
          We could not delete your account. Please try again or write to our grievance officer.
        </p>
      )}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line p-5 text-sm">
          <h2 className="font-display text-xl font-semibold">Your consents</h2>
          <p className="mt-1 text-muted">Change sharing and publishing choices on Edit profile. Every change is recorded with the date.</p>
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
