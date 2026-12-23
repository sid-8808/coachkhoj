"use server";

import { userClient } from "@/lib/supabase/clients";

export type LinkResult = { status: "ok"; apply: string; source: string | null } | { status: "login" | "no_profile" | "unpublished" | "gone" };

/** Official and source links for a vacancy: only for coaches with a published CoachKhoj profile (the database checks). */
export async function getVacancyLinks(id: string): Promise<LinkResult> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { status: "gone" };
  const sb = await userClient();
  if (!sb) return { status: "login" };
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return { status: "login" };
  const { data } = await sb.rpc("vacancy_links", { p_id: id });
  const row = (data as { status: string; apply_url: string | null; source_url: string | null }[] | null)?.[0];
  if (!row) return { status: "gone" };
  if (row.status === "ok") return row.apply_url ? { status: "ok", apply: row.apply_url, source: row.source_url } : { status: "gone" };
  return { status: row.status as "login" | "no_profile" | "unpublished" };
}
