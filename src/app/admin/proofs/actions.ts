"use server";

import { revalidatePath } from "next/cache";
import { userClient } from "@/lib/supabase/clients";

export async function reviewCompletion(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const decision = String(fd.get("decision") ?? "");
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || null;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["approved", "rejected"].includes(decision)) return;
  const sb = await userClient();
  if (!sb) return;
  // RLS lets only admins update; the database records reviewer and time and recalculates the badge.
  await sb.from("course_completions").update({ status: decision, review_note: decision === "rejected" ? note : null }).eq("id", id);
  revalidatePath("/admin/proofs");
}
