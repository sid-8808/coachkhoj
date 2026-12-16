import "server-only";
import { cache } from "react";
import { publicClient } from "@/lib/supabase/clients";

export const SETTING_DEFAULTS = {
  notice_bar: "A free listing portal, not a coaching academy. Coaches are independent; you deal with them directly.",
  home_eyebrow: "Free coach directory · Not an academy · No commission",
  home_headline: "Find the right sports coach, near you.",
  home_subhead:
    "Search coaches by sport and city, compare their experience and fees, and contact them directly. Free for athletes and parents. Free for coaches.",
  footer_tagline: "Free for athletes. Free for coaches. No commission.",
};
export type SettingKey = keyof typeof SETTING_DEFAULTS;

/** Editable site texts (admin → Settings), falling back to defaults if the database is unreachable. */
export const getSettings = cache(async (): Promise<Record<SettingKey, string>> => {
  const out = { ...SETTING_DEFAULTS };
  const db = publicClient();
  if (!db) return out;
  const { data } = await db.from("site_settings").select("key,value");
  for (const r of data ?? []) if (r.key in out && r.value) out[r.key as SettingKey] = r.value;
  return out;
});
