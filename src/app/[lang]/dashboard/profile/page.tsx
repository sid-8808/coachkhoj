import Link from "next/link";
import { ESPORTS_ENABLED } from "@/lib/site";
import { redirect } from "next/navigation";
import { ProfileEditor } from "./ProfileEditor";
import { autoLocalNames } from "@/lib/coach-names";
import { getCities, getEsportsTitles, getSports, isEsports } from "@/lib/data";
import { type Visibility } from "@/lib/consent";
import { cookies } from "next/headers";
import { userClient } from "@/lib/supabase/clients";

export const metadata = { title: "Edit profile" };

export default async function ProfilePage() {
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect("/login?next=/dashboard/profile");

  const [{ data: coach }, sports, cities, titles] = await Promise.all([
    sb.from("coaches").select("*").eq("user_id", auth.user.id).maybeSingle(),
    getSports(),
    getCities(),
    getEsportsTitles(),
  ]);
  const [{ data: priv }, { data: consents }] = await Promise.all([
    coach
      ? sb.from("coach_private").select("contact_email,contact_phone,email_visibility,phone_visibility").eq("coach_id", coach.id).maybeSingle()
      : Promise.resolve({ data: null }),
    sb.from("my_consents").select("purpose,granted"),
  ]);
  const consentMap = new Map((consents ?? []).map((c) => [c.purpose as string, c]));
  const hasBaseConsent = Boolean(consentMap.get("terms_privacy")?.granted && consentMap.get("age_18_plus")?.granted);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-4xl font-semibold">{coach ? "Edit your profile" : "Create your coach profile"}</h1>
        <p className="mt-1 text-muted">
          {coach?.status === "published" ? (
            <>
              Live at{" "}
              <Link className="underline" href={`/coach/${coach.slug}`}>
                coachkhoj.com/coach/{coach.slug}
              </Link>
              . Changes show as soon as you save.
            </>
          ) : (
            "Only you can see this until you press Publish."
          )}
        </p>
      </div>

      {coach?.status === "suspended" && (
        <p role="alert" className="mb-6 rounded-2xl border border-brand-red/30 bg-brand-red/5 p-4 text-sm">
          This profile is suspended and hidden from the public. Contact us if you think this is a mistake.
        </p>
      )}

      <ProfileEditor
        autoNames={coach ? autoLocalNames(coach.full_name) : null}
        userId={auth.user.id}
        coach={coach}
        contact={{
          email: priv?.contact_email ?? auth.user.email ?? "",
          phone: priv?.contact_phone ?? "",
          emailVisibility: (priv?.email_visibility as Visibility) ?? "hidden",
          phoneVisibility: (priv?.phone_visibility as Visibility) ?? "hidden",
        }}
        needsBaseConsent={!hasBaseConsent}
        sports={sports
          .filter((s) => ESPORTS_ENABLED || !isEsports(s) || s.id === coach?.sport_id)
          .map((s) => ({ id: s.id, name: s.name, esports: isEsports(s) }))}
        esportsTitles={titles.filter((t) => t.slug !== "pubg-mobile")}
        initialLang={(["hi", "mr"].includes((await cookies()).get("ck_lang")?.value ?? "") ? (await cookies()).get("ck_lang")!.value : "en") as "en" | "hi" | "mr"}
        cities={cities.map((c) => ({ id: c.id, name: c.name, state: c.state }))}
      />
    </div>
  );
}
