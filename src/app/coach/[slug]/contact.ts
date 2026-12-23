"use server";

import { userClient } from "@/lib/supabase/clients";

export type RevealResult =
  | { status: "ok"; email: string | null; phone: string | null }
  | { status: "login" }
  | { status: "limited" }
  | { status: "none" };

/** Signed-in visitors only, fetched on click, capped per day in the database. */
export async function revealContact(coachId: string): Promise<RevealResult> {
  if (!/^[0-9a-f-]{36}$/i.test(coachId)) return { status: "none" };
  const sb = await userClient();
  if (!sb) return { status: "login" };
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return { status: "login" };
  const { data } = await sb.rpc("coach_public_contact", { coach: coachId });
  const row = (data as { email: string | null; phone: string | null; limited: boolean }[] | null)?.[0];
  if (!row) return { status: "none" };
  if (row.limited) return { status: "limited" };
  return row.email || row.phone ? { status: "ok", email: row.email, phone: row.phone } : { status: "none" };
}
