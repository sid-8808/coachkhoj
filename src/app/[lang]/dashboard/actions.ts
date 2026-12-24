"use server";

import { revalidatePath } from "@/lib/revalidate";
import { autoLocalNames } from "@/lib/coach-names";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/[lang]/actions";
import { NOTICE_VERSION, type Visibility } from "@/lib/consent";
import { userClient } from "@/lib/supabase/clients";

const str = (fd: FormData, k: string, max = 500) => String(fd.get(k) ?? "").trim().slice(0, max);
const num = (fd: FormData, k: string) => {
  const v = str(fd, k, 12);
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.round(n) : null;
};
const url = (fd: FormData, k: string) => {
  const v = str(fd, k, 300);
  if (!v) return null;
  try {
    const u = new URL(v.startsWith("http") ? v : `https://${v}`);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
};
const lines = (fd: FormData, k: string) =>
  str(fd, k, 6000)
    .split("\n")
    .map((l) => l.split("|").map((p) => p.trim()))
    .filter((p) => p[0] || p[1]);

async function requireUser() {
  const sb = await userClient();
  if (!sb) redirect("/login");
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/login?next=/dashboard");
  return { sb, user: data.user };
}

const VIS: Visibility[] = ["hidden", "after_enquiry", "public"];
const vis = (fd: FormData, k: string): Visibility => (VIS.includes(str(fd, k, 20) as Visibility) ? (str(fd, k, 20) as Visibility) : "hidden");

export async function saveProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  const { sb, user } = await requireUser();
  const intent = str(fd, "intent", 20);

  // Current consent state for this user (latest record per purpose).
  const { data: consentRows } = await sb.from("my_consents").select("purpose,granted");
  const current = new Map((consentRows ?? []).map((r) => [r.purpose as string, r.granted as boolean]));
  const isNew = !current.get("terms_privacy") || !current.get("age_18_plus");
  if (isNew && (fd.get("age_18_plus") !== "on" || fd.get("terms_privacy") !== "on")) {
    return { ok: false, message: "Please confirm you are 18 or older and agree to the Terms and Privacy Policy." };
  }

  const full_name = str(fd, "full_name", 120);
  const sport_id = num(fd, "sport_id");
  if (full_name.length < 2) return { ok: false, message: "Please enter your full name." };
  if (!sport_id) return { ok: false, message: "Please choose your main sport." };

  const fee_min = num(fd, "fee_min");
  const fee_max = num(fd, "fee_max");
  if (fee_min != null && fee_max != null && fee_max < fee_min) return { ok: false, message: "Maximum fee must be at least the minimum fee." };

  const achievements = lines(fd, "achievements").map(([year, title, source_url]) =>
    title ? { year: year || undefined, title, source_url: source_url?.startsWith("http") ? source_url : undefined } : { title: year },
  );
  const academies = lines(fd, "academies")
    .filter(([name]) => name)
    .map(([name, city, area, role, url]) => ({
      name: name.slice(0, 120),
      city: city?.slice(0, 60) || null,
      area: area?.slice(0, 80) || null,
      role: role?.slice(0, 60) || null,
      url: url?.startsWith("http") ? url.slice(0, 300) : null,
    }))
    .slice(0, 15);
  const certifications = lines(fd, "certifications").map(([title, issuer, year]) => ({ title, issuer: issuer || undefined, year: year || undefined }));

  const row = {
    full_name,
    headline: str(fd, "headline", 160) || null,
    bio: str(fd, "bio", 5000) || null,
    sport_id,
    city_id: num(fd, "city_id"),
    area: str(fd, "area", 120) || null,
    languages: str(fd, "languages", 200).split(",").map((s) => s.trim()).filter(Boolean).slice(0, 8),
    years_experience: num(fd, "years_experience"),
    fee_min,
    fee_max,
    fee_unit: ["session", "month", "hour"].includes(str(fd, "fee_unit")) ? str(fd, "fee_unit") : "month",
    training_modes: fd.getAll("training_modes").map(String).filter((m) => ["private", "group", "online", "camp"].includes(m)),
    // The database keeps only recognised titles, and only on esports profiles.
    esports_titles: fd.getAll("esports_titles").map(String).filter((t) => /^[a-z0-9-]{1,40}$/.test(t)).slice(0, 18),
    esports_ranks: Object.fromEntries(
      fd
        .getAll("esports_titles")
        .map(String)
        .filter((t) => /^[a-z0-9-]{1,40}$/.test(t))
        .map((t) => [t, str(fd, `rank_${t}`, 40)])
        .filter(([, r]) => r),
    ),
    esports_specialties: fd.getAll("esports_specialties").map(String).filter((t) => /^[a-z-]{1,20}$/.test(t)).slice(0, 8),
    hours_coached: (() => {
      const h = num(fd, "hours_coached");
      return h != null && h >= 0 && h <= 100000 ? Math.round(h) : null;
    })(),
    age_groups: fd.getAll("age_groups").map(String).filter((m) => ["kids", "teens", "adults", "pro"].includes(m)),
    achievements: achievements.slice(0, 30),
    academies,
    playing_career: str(fd, "playing_career", 300) || null,
    name_local: (() => {
      // Keep only spellings the coach changed; ours are added when the page is shown.
      const auto = autoLocalNames(full_name) ?? {};
      const out: Record<string, string> = {};
      for (const code of ["hi", "mr", "ta", "te", "kn", "bn"]) {
        const v = str(fd, `name_local_${code}`, 120);
        if (v && v !== auto[code]) out[code] = v;
      }
      return out;
    })(),
    certifications: certifications.slice(0, 20),
    photo_url: str(fd, "photo_url", 500) || null,
    website_url: url(fd, "website_url"),
    instagram_url: url(fd, "instagram_url"),
    youtube_url: url(fd, "youtube_url"),
    linkedin_url: url(fd, "linkedin_url"),
    featured_opt_in: fd.get("featured_opt_in") === "on",
    ...(intent === "publish" ? { status: "published" as const } : intent === "unpublish" ? { status: "draft" as const } : {}),
  };

  if (intent === "publish" && fd.get("consent") !== "on") {
    return { ok: false, message: "Please confirm the details are accurate and that you agree to publish them." };
  }

  const { data: existing } = await sb.from("coaches").select("id,slug").eq("user_id", user.id).maybeSingle();
  const res = existing
    ? await sb.from("coaches").update(row).eq("id", existing.id).select("id,slug,status").single()
    : await sb.from("coaches").insert({ ...row, user_id: user.id }).select("id,slug,status").single();

  if (res.error || !res.data) return { ok: false, message: "Could not save your profile. Please check the fields and try again." };

  const contact_email = str(fd, "contact_email", 200) || null;
  const contact_phone = str(fd, "contact_phone", 20) || null;
  const email_visibility = contact_email ? vis(fd, "email_visibility") : "hidden";
  const phone_visibility = contact_phone ? vis(fd, "phone_visibility") : "hidden";
  await sb.from("coach_private").upsert({ coach_id: res.data.id, contact_email, contact_phone, email_visibility, phone_visibility });

  // Record every consent that changed, granted or withdrawn (append-only ledger).
  const wanted: Record<string, boolean> = {
    age_18_plus: true,
    terms_privacy: true,
    featured: row.featured_opt_in,
    email_after_enquiry: email_visibility !== "hidden",
    email_public: email_visibility === "public",
    phone_after_enquiry: phone_visibility !== "hidden",
    phone_public: phone_visibility === "public",
    publish_profile: res.data.status === "published",
  };
  const changes = Object.entries(wanted)
    .filter(([purpose, granted]) => (current.get(purpose) ?? false) !== granted || (!current.has(purpose) && granted))
    .map(([purpose, granted]) => ({ user_id: user.id, purpose, granted, notice_version: NOTICE_VERSION }));
  if (changes.length) await sb.from("consent_log").insert(changes);

  revalidatePath(`/coach/${res.data.slug}`);
  revalidatePath("/");
  revalidatePath("/dashboard", "layout");
  const msg =
    intent === "publish"
      ? "Published! Your profile is now live."
      : intent === "unpublish"
        ? "Your profile is now hidden from the public."
        : res.data.status === "published"
          ? "Saved. Changes appear on your public page within a minute."
          : "Draft saved. Press Publish when you're ready.";
  return { ok: true, message: msg };
}

export async function setEnquiryStatus(fd: FormData) {
  const { sb } = await requireUser();
  const id = str(fd, "id", 64);
  const status = str(fd, "status", 10);
  if (!["new", "replied", "closed"].includes(status)) return;
  await sb.from("enquiries").update({ status }).eq("id", id);
  revalidatePath("/dashboard", "layout");
}

export async function deleteAccount(fd: FormData) {
  const { sb, user } = await requireUser();
  if (str(fd, "confirm", 10) !== "DELETE") return;
  const { data } = await sb.from("coaches").select("slug").eq("user_id", user.id).maybeSingle();
  const { data: files } = await sb.storage.from("coach-photos").list(user.id);
  if (files?.length) await sb.storage.from("coach-photos").remove(files.map((f) => `${user.id}/${f.name}`));
  const { data: proofs } = await sb.storage.from("course-proofs").list(user.id, { limit: 1000 });
  if (proofs?.length) await sb.storage.from("course-proofs").remove(proofs.map((f) => `${user.id}/${f.name}`));
  const { error } = await sb.rpc("delete_my_account");
  if (error) redirect("/dashboard/settings?delete_error=1");
  await sb.auth.signOut();
  if (data?.slug) revalidatePath(`/coach/${data.slug}`);
  revalidatePath("/");
  redirect("/?account_deleted=1");
}

/** Records that the signed-in user has seen the current privacy notice. */
export async function acknowledgeNotice() {
  const sb = await userClient();
  if (!sb) return;
  const { data } = await sb.auth.getUser();
  if (!data.user) return;
  await sb.from("consent_log").insert({ user_id: data.user.id, purpose: "terms_privacy", granted: true, notice_version: NOTICE_VERSION });
  revalidatePath("/dashboard", "layout");
}
