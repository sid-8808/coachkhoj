"use server";

import { revalidatePath } from "next/cache";
import { requireModule } from "@/lib/access";

const UUID = /^[0-9a-f-]{36}$/i;

export async function decideOrg(fd: FormData) {
  const { sb } = await requireModule("jobs", "/admin/organisations");
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!UUID.test(id) || !["verified", "rejected", "suspended", "pending"].includes(status)) return;
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || null;
  await sb.from("organisations").update({ status, moderation_note: status === "verified" ? null : note }).eq("id", id);
  revalidatePath("/admin/organisations");
  revalidatePath("/organisations");
  revalidatePath("/org/[slug]", "page");
  revalidatePath("/jobs");
}

export async function decideJob(fd: FormData) {
  const { sb } = await requireModule("jobs", "/admin/organisations");
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!UUID.test(id) || !["approved", "rejected", "pending", "closed"].includes(status)) return;
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || null;
  await sb.from("jobs").update({ status, moderation_note: status === "rejected" ? note : null }).eq("id", id);
  revalidatePath("/admin/organisations");
  revalidatePath("/jobs");
  revalidatePath("/jobs/[id]", "page");
  revalidatePath("/org/[slug]", "page");
}
