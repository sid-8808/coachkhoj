"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { revalidatePath } from "@/lib/revalidate";

const refresh = (slug: string) => {
  revalidatePath("/match-analysis");
  revalidatePath(`/match-analysis/${slug}`);
};

export async function setMatchStatus(fd: FormData) {
  const { sb } = await requireAdmin("content");
  const slug = String(fd.get("slug") ?? "");
  const status = fd.get("status") === "published" ? "published" : "draft";
  await sb.from("match_analyses").update({ status }).eq("slug", slug);
  refresh(slug);
  redirect("/admin/match-analysis?saved=1");
}

export async function setMatchFeatured(fd: FormData) {
  const { sb } = await requireAdmin("content");
  const slug = String(fd.get("slug") ?? "");
  await sb.from("match_analyses").update({ featured: fd.get("featured") === "1" }).eq("slug", slug);
  refresh(slug);
  redirect("/admin/match-analysis?saved=1");
}

export async function deleteMatch(fd: FormData) {
  const { sb } = await requireAdmin("content");
  const slug = String(fd.get("slug") ?? "");
  await sb.from("match_analyses").delete().eq("slug", slug);
  refresh(slug);
  redirect("/admin/match-analysis?deleted=1");
}
