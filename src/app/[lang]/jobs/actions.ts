"use server";

import { userClient } from "@/lib/supabase/clients";

export type Denied = { status: "login" | "not_coach" | "no_profile" | "unpublished" | "gone" };
export type VacancyDetails =
  | { status: "ok"; sports: string | null; posts: number | null; pay: string | null; note: string | null; apply: string; source: string | null }
  | Denied;
export type JobDetails = { status: "ok"; description: string; pay_min: number | null; pay_max: number | null; pay_unit: string } | Denied;

const UUID = /^[0-9a-f-]{36}$/i;

async function client() {
  const sb = await userClient();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data.user ? sb : null;
}

/** Government/school vacancy details and links: coaches with a published profile only (the database decides). */
export async function getVacancyDetails(id: string): Promise<VacancyDetails> {
  if (!UUID.test(id)) return { status: "gone" };
  const sb = await client();
  if (!sb) return { status: "login" };
  const { data } = await sb.rpc("vacancy_details", { p_id: id });
  const r = (data as { status: string; sports: string | null; posts: number | null; pay: string | null; note: string | null; apply_url: string | null; source_url: string | null }[] | null)?.[0];
  if (!r) return { status: "gone" };
  if (r.status !== "ok") return { status: r.status as Denied["status"] };
  return r.apply_url ? { status: "ok", sports: r.sports, posts: r.posts, pay: r.pay, note: r.note, apply: r.apply_url, source: r.source_url } : { status: "gone" };
}

/** Organisation job description and pay: coaches with a published profile only. */
export async function getJobDetails(id: string): Promise<JobDetails> {
  if (!UUID.test(id)) return { status: "gone" };
  const sb = await client();
  if (!sb) return { status: "login" };
  const { data } = await sb.rpc("job_details", { p_id: id });
  const r = (data as { status: string; description: string | null; pay_min: number | null; pay_max: number | null; pay_unit: string | null }[] | null)?.[0];
  if (!r) return { status: "gone" };
  if (r.status !== "ok") return { status: r.status as Denied["status"] };
  return r.description ? { status: "ok", description: r.description, pay_min: r.pay_min, pay_max: r.pay_max, pay_unit: r.pay_unit ?? "month" } : { status: "gone" };
}
