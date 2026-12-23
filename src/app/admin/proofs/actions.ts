"use server";

import { revalidatePath } from "@/lib/revalidate";
import { after } from "next/server";
import { tierInfo, type BadgeTier } from "@/lib/badges";
import { requestOrigin, sendEmail } from "@/lib/email";
import { userClient } from "@/lib/supabase/clients";

type Info = {
  coach_name: string;
  coach_email: string | null;
  course_title: string;
  provider: string;
  status: string;
  review_note: string | null;
  learning_badge: BadgeTier | null;
  learning_badge_code: string | null;
  learning_courses: number;
};
const RANK: Record<string, number> = { bronze: 1, silver: 2, gold: 3 };

export async function reviewCompletion(fd: FormData) {
  const id = String(fd.get("id") ?? "");
  const decision = String(fd.get("decision") ?? "");
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || null;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !["approved", "rejected"].includes(decision)) return;
  const sb = await userClient();
  if (!sb) return;
  const info = async () => (((await sb.rpc("completion_notice_info", { p_completion: id })).data as Info[] | null) ?? [])[0];

  const before = await info();
  // RLS lets only admins update; the database records reviewer and time and recalculates the badge.
  const { error } = await sb.from("course_completions").update({ status: decision, review_note: decision === "rejected" ? note : null }).eq("id", id);
  revalidatePath("/admin/proofs");
  if (error || !before) return;
  const now = await info();
  if (!now?.coach_email) return;
  const origin = await requestOrigin();
  const hi = `Hi ${now.coach_name},`;
  const sign = "\n\nCoachKhoj\nA free listing portal for coaches. Not a coaching academy.";

  const emails: [string, string][] = [];
  if (decision === "approved") {
    emails.push([
      `Approved: ${now.course_title}`,
      `${hi}\n\nYour certificate for "${now.course_title}" (${now.provider}) has been checked and approved. It now counts towards your CoachKhoj learning badge (${now.learning_courses} approved so far).\n\nSee your progress: ${origin}/dashboard/learning${sign}`,
    ]);
  } else {
    emails.push([
      `Please check your certificate: ${now.course_title}`,
      `${hi}\n\nWe couldn't accept the certificate you uploaded for "${now.course_title}".${note ? `\n\nReason: ${note}` : ""}\n\nYou can upload it again here: ${origin}/dashboard/learning${sign}`,
    ]);
  }
  const gained = now.learning_badge && (RANK[now.learning_badge] ?? 0) > (RANK[before.learning_badge ?? ""] ?? 0);
  if (gained && now.learning_badge && now.learning_badge_code) {
    const t = tierInfo(now.learning_badge);
    emails.push([
      `You've earned the CoachKhoj ${t.label} badge`,
      `${hi}\n\nCongratulations! You've earned the ${t.label} badge for completing ${now.learning_courses} free coaching courses. It now shows on your public profile and puts you higher in search.\n\nDownload your certificate: ${origin}/verify/${now.learning_badge_code}/certificate.pdf\nAnyone can check it here: ${origin}/verify/${now.learning_badge_code}\n\nThe badge recognises continued learning. It is not a coaching qualification or licence.${sign}`,
    ]);
  }
  const to = now.coach_email;
  after(async () => {
    for (const [subject, text] of emails) await sendEmail(to, subject, text);
  });
}
