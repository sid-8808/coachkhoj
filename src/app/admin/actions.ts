"use server";

import { revalidatePath } from "@/lib/revalidate";
import { redirect } from "next/navigation";
import { bool, list, num, requireAdmin, slugify, text } from "@/lib/admin";

const revalidateSite = () => revalidatePath("/", "layout");

// ---------- Posts (stories & guides) ----------
export async function savePost(fd: FormData) {
  const { sb } = await requireAdmin("content");
  const id = text(fd, "id", 40);
  const title = text(fd, "title", 200) ?? "Untitled";
  const kind = text(fd, "kind", 10) === "story" ? "story" : "guide";
  const status = text(fd, "status", 12) === "published" ? "published" : "draft";
  const slug = slugify(text(fd, "slug", 100) ?? title) || `post-${Date.now()}`;
  const row = {
    title,
    kind,
    slug,
    status,
    excerpt: text(fd, "excerpt", 300),
    body_md: text(fd, "body_md", 60000) ?? "",
    subject_name: kind === "story" ? text(fd, "subject_name", 120) : null,
    audience: kind === "guide" ? (["coaches", "parents"].find((a) => a === text(fd, "audience", 10)) ?? "all") : "all",
    trending: kind === "guide" && fd.get("trending") === "on",
    sport_id: num(fd, "sport_id"),
    author_name: text(fd, "author_name", 80) ?? "CoachKhoj",
    cover_url: text(fd, "cover_url", 500),
    cover_credit: text(fd, "cover_credit", 200),
    cover_credit_url: text(fd, "cover_credit_url", 500),
    published_at: status === "published" ? (text(fd, "published_at", 40) ?? new Date().toISOString()) : text(fd, "published_at", 40),
    updated_at: new Date().toISOString(),
  };
  const res = id ? await sb.from("posts").update(row).eq("id", id).select("id").single() : await sb.from("posts").insert(row).select("id").single();
  if (res.error) redirect(`/admin/content/${id ?? "new"}?error=${encodeURIComponent(res.error.message.includes("duplicate") ? "That web address (slug) is already used." : "Could not save.")}`);
  revalidateSite();
  redirect(`/admin/content/${res.data.id}?saved=1`);
}

export async function deletePost(fd: FormData) {
  const { sb } = await requireAdmin("content");
  const id = text(fd, "id", 40);
  if (id) await sb.from("posts").delete().eq("id", id);
  revalidateSite();
  redirect("/admin/content?deleted=1");
}

// ---------- Learn courses ----------
export async function saveCourse(fd: FormData) {
  const { sb } = await requireAdmin("courses");
  const id = text(fd, "id", 40);
  const topic = text(fd, "topic", 10);
  const row = {
    title: text(fd, "title", 200) ?? "Untitled course",
    provider: text(fd, "provider", 200) ?? "",
    topic: topic === "safety" || topic === "sport" ? topic : "general",
    sport_id: num(fd, "sport_id"),
    languages: list(fd, "languages").length ? list(fd, "languages") : ["English"],
    duration: text(fd, "duration", 60),
    description: text(fd, "description", 600) ?? "",
    certificate: text(fd, "certificate", 120) ?? "Free certificate on completion",
    audience_note: text(fd, "audience_note", 120),
    url: text(fd, "url", 500) ?? "",
    last_checked: text(fd, "last_checked", 10) ?? new Date().toISOString().slice(0, 10),
    sort_order: num(fd, "sort_order") ?? 100,
    active: bool(fd, "active"),
  };
  if (!/^https:\/\//.test(row.url)) redirect(`/admin/courses/${id ?? "new"}?error=${encodeURIComponent("The course link must start with https://")}`);
  const res = id ? await sb.from("learning_resources").update(row).eq("id", id).select("id").single() : await sb.from("learning_resources").insert(row).select("id").single();
  if (res.error) redirect(`/admin/courses/${id ?? "new"}?error=${encodeURIComponent("Could not save.")}`);
  revalidateSite();
  redirect(`/admin/courses?saved=1`);
}

// ---------- National coaches ----------
export async function saveNational(fd: FormData) {
  const { sb } = await requireAdmin("national");
  const id = text(fd, "id", 40);
  const row = {
    sport_id: num(fd, "sport_id") ?? 1,
    team: text(fd, "team", 60) ?? "National team",
    role: text(fd, "role", 60) ?? "Head coach",
    full_name: text(fd, "full_name", 120) ?? "",
    photo_url: text(fd, "photo_url", 500),
    photo_credit: text(fd, "photo_credit", 160),
    photo_credit_url: (text(fd, "photo_credit_url", 500) ?? "").startsWith("https://") ? text(fd, "photo_credit_url", 500) : null,
    source_url: text(fd, "source_url", 500),
    as_of: text(fd, "as_of", 10) ?? new Date().toISOString().slice(0, 10),
    sort_order: num(fd, "sort_order") ?? 100,
    active: bool(fd, "active"),
  };
  const res = id ? await sb.from("national_coaches").update(row).eq("id", id) : await sb.from("national_coaches").insert(row);
  if (res.error) redirect(`/admin/national/${id ?? "new"}?error=${encodeURIComponent("Could not save.")}`);
  revalidateSite();
  redirect(`/admin/national?saved=1`);
}

// ---------- Coach moderation ----------
export async function moderateCoach(fd: FormData) {
  const { sb } = await requireAdmin("coaches");
  const id = text(fd, "id", 40);
  const action = text(fd, "action", 20);
  if (!id) return;
  const patch: Record<string, unknown> =
    action === "verify" ? { verified: true }
    : action === "unverify" ? { verified: false }
    : action === "suspend" ? { status: "suspended" }
    : action === "unsuspend" ? { status: "draft" }
    : action === "unpublish" ? { status: "draft" }
    : action === "publish" ? { status: "published" }
    : {};
  if (Object.keys(patch).length) await sb.from("coaches").update(patch).eq("id", id);
  revalidateSite();
  revalidatePath("/admin/coaches");
}

// ---------- Coach of the Day ----------
export async function saveFeature(fd: FormData) {
  const { sb } = await requireAdmin("featured");
  const date = text(fd, "feature_date", 10);
  const slug = text(fd, "coach_slug", 120);
  if (!date || !slug) redirect(`/admin/featured?error=${encodeURIComponent("Pick a date and a coach.")}`);
  const { data: coach } = await sb.from("coaches").select("id,status").eq("slug", slug!.split("/").pop()!).maybeSingle();
  if (!coach || coach.status !== "published") redirect(`/admin/featured?error=${encodeURIComponent("No published coach with that profile address.")}`);
  const { error } = await sb
    .from("featured_coaches")
    .upsert({ feature_date: date, coach_id: coach!.id, story_md: text(fd, "story_md", 4000), approved: bool(fd, "approved") }, { onConflict: "feature_date" });
  if (error) redirect(`/admin/featured?error=${encodeURIComponent("Could not save.")}`);
  revalidateSite();
  redirect("/admin/featured?saved=1");
}

export async function deleteFeature(fd: FormData) {
  const { sb } = await requireAdmin("featured");
  const date = text(fd, "feature_date", 10);
  if (date) await sb.from("featured_coaches").delete().eq("feature_date", date);
  revalidateSite();
  redirect("/admin/featured");
}

// ---------- Inbox ----------
export async function markHandled(fd: FormData) {
  const { sb } = await requireAdmin("inbox");
  const id = text(fd, "id", 40);
  const table = text(fd, "table", 30);
  const undo = bool(fd, "undo");
  if (!id) return;
  if (table === "contact_messages" || table === "nominations") {
    await sb.from(table).update({ handled_at: undo ? null : new Date().toISOString() }).eq("id", id);
  } else if (table === "removal_requests") {
    await sb.from("removal_requests").update({ status: undo ? "open" : "done" }).eq("id", id);
  }
  revalidatePath("/admin/inbox");
}

// ---------- Settings ----------
export async function saveSettings(fd: FormData) {
  const { sb } = await requireAdmin("settings");
  const keys = ["notice_bar", "home_eyebrow", "home_headline", "home_subhead", "footer_tagline"];
  for (const k of keys) {
    const v = text(fd, k, 400);
    if (v) await sb.from("site_settings").update({ value: v }).eq("key", k);
  }
  revalidateSite();
  redirect("/admin/settings?saved=1");
}
