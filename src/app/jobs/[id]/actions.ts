"use server";

import { userClient } from "@/lib/supabase/clients";

type State = { ok: boolean; message: string } | null;

export async function applyToJob(_prev: State, fd: FormData): Promise<State> {
  const sb = await userClient();
  if (!sb) return { ok: false, message: "Applications aren't available right now." };
  const { data } = await sb.auth.getUser();
  if (!data.user) return { ok: false, message: "Please log in first." };
  const jobId = String(fd.get("job_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(jobId)) return { ok: false, message: "This job is no longer available." };
  const { data: coach } = await sb.from("coaches").select("id,status").eq("user_id", data.user.id).maybeSingle();
  if (!coach) return { ok: false, message: "Create your coach profile first, then apply." };
  if (coach.status !== "published") return { ok: false, message: "Publish your coach profile first, so the organisation can see it." };
  if (fd.get("consent") !== "on") return { ok: false, message: "Please agree to share your profile and contact details with this organisation." };
  const phone = String(fd.get("share_phone") ?? "").trim().slice(0, 20) || null;
  const email = String(fd.get("share_email") ?? "").trim().slice(0, 200) || null;
  if (!phone && !email) return { ok: false, message: "Add a phone number or email so the organisation can contact you." };
  const { error } = await sb.from("job_applications").insert({
    job_id: jobId,
    coach_id: coach.id,
    message: String(fd.get("message") ?? "").trim().slice(0, 1500) || null,
    share_phone: phone,
    share_email: email,
  });
  if (error) return { ok: false, message: error.code === "23505" ? "You've already applied for this job." : "Could not send your application. Please try again." };
  return { ok: true, message: "Application sent. The organisation will contact you directly. You can see it under Dashboard → Jobs." };
}
