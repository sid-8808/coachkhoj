"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { revalidatePath } from "@/lib/revalidate";

export async function connectInstagram(fd: FormData) {
  const { sb } = await requireAdmin("content");
  const token = String(fd.get("token") ?? "").trim();
  const { error } = await sb.rpc("instagram_set_token", { p_token: token });
  if (error) redirect(`/admin/instagram?error=${encodeURIComponent(error.message.slice(0, 120))}`);
  revalidatePath("/");
  redirect("/admin/instagram?saved=1");
}

export async function disconnectInstagram() {
  const { sb } = await requireAdmin("content");
  await sb.rpc("instagram_disconnect");
  revalidatePath("/");
  redirect("/admin/instagram?removed=1");
}
