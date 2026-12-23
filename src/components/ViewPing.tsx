"use client";

import { useEffect } from "react";
import { browserClient } from "@/lib/supabase/browser";

/** Counts one profile view per visit (no visitor data stored, bots and repeat reloads skipped). */
export function ViewPing({ coachId }: { coachId: string }) {
  useEffect(() => {
    try {
      if (navigator.webdriver || /bot|crawl|spider|preview|headless/i.test(navigator.userAgent)) return;
      const key = `ck_v_${coachId}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage unavailable: still count once per page load
    }
    void browserClient()?.rpc("record_profile_view", { p_coach: coachId });
  }, [coachId]);
  return null;
}
