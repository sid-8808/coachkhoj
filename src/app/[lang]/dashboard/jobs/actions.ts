"use server";

import { revalidatePath } from "@/lib/revalidate";
import { redirect } from "next/navigation";
import { userClient } from "@/lib/supabase/clients";

async function me() {
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/login?next=/dashboard/jobs");
  const { data: coach } = await sb.from("coaches").select("id").eq("user_id", data.user.id).maybeSingle();
  return { sb, coach };
}

/** Coach confirms an invite, asks to be listed at an organisation, or leaves it. */
export async function coachOrgAction(fd: FormData) {
  const { sb, coach } = await me();
  if (!coach) redirect("/dashboard/profile");
  const org = String(fd.get("org_id") ?? "");
  const act = String(fd.get("act") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(org)) return;
  if (act === "remove") await sb.from("org_coaches").delete().eq("org_id", org).eq("coach_id", coach.id);
  else if (act === "confirm") await sb.from("org_coaches").update({ coach_ok: true }).eq("org_id", org).eq("coach_id", coach.id);
  else if (act === "request") await sb.from("org_coaches").upsert({ org_id: org, coach_id: coach.id, coach_ok: true }, { onConflict: "org_id,coach_id" });
  revalidatePath("/dashboard/jobs");
  revalidatePath("/org/[slug]", "page");
  revalidatePath("/coach/[slug]", "page");
}

export async function withdrawApplication(fd: FormData) {
  const { sb } = await me();
  const id = String(fd.get("id") ?? "");
  if (/^[0-9a-f-]{36}$/i.test(id)) await sb.from("job_applications").delete().eq("id", id);
  revalidatePath("/dashboard/jobs");
}
