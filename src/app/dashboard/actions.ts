"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/actions";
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

export async function saveProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  const { sb, user } = await requireUser();
  const intent = str(fd, "intent", 20);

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
    age_groups: fd.getAll("age_groups").map(String).filter((m) => ["kids", "teens", "adults", "pro"].includes(m)),
    achievements: achievements.slice(0, 30),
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
  await sb.from("coach_private").upsert({ coach_id: res.data.id, contact_email, contact_phone });

  revalidatePath(`/coach/${res.data.slug}`);
  revalidatePath("/");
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
  revalidatePath("/dashboard/enquiries");
}

export async function deleteProfile(fd: FormData) {
  const { sb, user } = await requireUser();
  if (str(fd, "confirm", 10) !== "DELETE") return;
  const { data } = await sb.from("coaches").select("slug").eq("user_id", user.id).maybeSingle();
  await sb.from("coaches").delete().eq("user_id", user.id);
  const { data: files } = await sb.storage.from("coach-photos").list(user.id);
  if (files?.length) await sb.storage.from("coach-photos").remove(files.map((f) => `${user.id}/${f.name}`));
  if (data?.slug) revalidatePath(`/coach/${data.slug}`);
  redirect("/dashboard?deleted=1");
}
