"use server";

import { revalidatePath } from "@/lib/revalidate";
import { requireModule } from "@/lib/access";

export async function moderateReview(fd: FormData) {
  const { sb } = await requireModule("reviews", "/admin/reviews");
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["approved", "rejected", "pending"].includes(status)) return;
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || null;
  const { data } = await sb.from("reviews").update({ status, moderation_note: status === "rejected" ? note : null }).eq("id", id).select("coach_id").maybeSingle();
  revalidatePath("/admin/reviews");
  if (data) revalidatePath("/coach/[slug]", "page");
}
