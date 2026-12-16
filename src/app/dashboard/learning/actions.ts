"use server";

import { after } from "next/server";
import { ADMIN_ALERT_EMAIL, requestOrigin, sendEmail } from "@/lib/email";
import { userClient } from "@/lib/supabase/clients";

type Info = { coach_name: string; course_title: string; provider: string; status: string };

/** Called right after a coach uploads a certificate: tells the admins. The database only returns the row to its owner. */
export async function notifyUploaded(completionId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(completionId)) return;
  const sb = await userClient();
  if (!sb) return;
  const { data } = await sb.rpc("completion_notice_info", { p_completion: completionId });
  const info = ((data as Info[] | null) ?? [])[0];
  if (!info || info.status !== "pending") return;
  const origin = await requestOrigin();
  after(() =>
    sendEmail(
      ADMIN_ALERT_EMAIL,
      `Certificate to review: ${info.coach_name}`,
      `${info.coach_name} uploaded a certificate for "${info.course_title}" (${info.provider}).\n\nReview it here: ${origin}/admin/proofs\n\nApprove only if the certificate names this coach and matches the course.`,
    ),
  );
}
