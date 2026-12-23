"use server";

import { revalidatePath } from "@/lib/revalidate";
import { redirect } from "next/navigation";
import { requireModule } from "@/lib/access";

export async function submitReview(fd: FormData) {
  const { sb, user } = await requireModule("visitor_reviews", "/me/reviews");
  const coachId = String(fd.get("coach_id") ?? "");
  const slug = String(fd.get("slug") ?? "");
  const rating = Number(fd.get("rating"));
  const body = String(fd.get("body") ?? "").trim().slice(0, 1500);
  const name = String(fd.get("display_name") ?? "").trim().slice(0, 60);
  const back = `/me/reviews/new?coach=${encodeURIComponent(slug)}`;
  if (!/^[0-9a-f-]{36}$/i.test(coachId)) redirect("/me/reviews");
  if (!(rating >= 1 && rating <= 5)) redirect(`${back}&err=rating`);
  if (body.length < 20) redirect(`${back}&err=short`);
  if (name.length < 2) redirect(`${back}&err=name`);
  if (fd.get("honest") !== "on") redirect(`${back}&err=honest`);

  const { data: existing } = await sb.from("reviews").select("id").eq("coach_id", coachId).eq("user_id", user.id).maybeSingle();
  const res = existing
    ? await sb.from("reviews").update({ rating, body, display_name: name }).eq("id", existing.id)
    : await sb.from("reviews").insert({ coach_id: coachId, user_id: user.id, rating, body, display_name: name });
  if (res.error) redirect(`${back}&err=failed`);
  revalidatePath("/me/reviews");
  redirect("/me/reviews?sent=1");
}

export async function deleteReview(fd: FormData) {
  const { sb, user } = await requireModule("visitor_reviews", "/me/reviews");
  const id = String(fd.get("id") ?? "");
  if (/^[0-9a-f-]{36}$/i.test(id)) await sb.from("reviews").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/me/reviews");
  revalidatePath("/coach/[slug]", "page");
}
