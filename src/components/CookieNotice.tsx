"use client";

import { Analytics } from "@vercel/analytics/next";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useT } from "@/lib/i18n/client";

const KEY = "ck_cookie_choice";
type Choice = "all" | "essential" | null;
const listeners = new Set<() => void>();

function read(): Choice {
  try {
    const v = localStorage.getItem(KEY);
    return v === "all" || v === "essential" ? v : null;
  } catch {
    return "essential"; // storage blocked: treat as declined, don't nag
  }
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function save(v: Choice) {
  try {
    if (v) localStorage.setItem(KEY, v);
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}
const useChoice = () => useSyncExternalStore(subscribe, read, () => "essential" as Choice);

/** Cookie choice banner: Accept all, or essential only. Shown until the visitor chooses. */
export function CookieNotice() {
  const choice = useChoice();
  const t = useT();
  return (
    <>
      {choice === "all" && <Analytics />}
      {choice === null && (
        <div role="region" aria-label={t("Cookie choice")} className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border border-line bg-white p-4 shadow-lg sm:p-5">
          <p className="text-sm text-ink">
            <span className="font-semibold">{t("Cookies on CoachKhoj.")}</span>{" "}
            {t("Essential cookies keep you signed in and remember your language, and are always on. With your permission we also count visits anonymously to improve the site. No advertising cookies.")}{" "}
            <Link href="/privacy" className="font-semibold underline">
              {t("Privacy policy")}
            </Link>
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button onClick={() => save("essential")} className="rounded-xl border border-line px-5 py-2 text-sm font-semibold text-ink hover:border-ink">
              {t("Essential only")}
            </button>
            <button onClick={() => save("all")} className="rounded-xl bg-gold px-5 py-2 text-sm font-semibold text-ink hover:bg-gold-deep">
              {t("Accept all cookies")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Footer link that reopens the banner so visitors can change their choice. */
export function CookieSettingsLink() {
  const t = useT();
  return (
    <button type="button" onClick={() => save(null)} className="underline">
      {t("Cookie settings")}
    </button>
  );
}
