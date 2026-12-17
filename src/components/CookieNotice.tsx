"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const KEY = "ck_cookie_notice";
const VERSION = "1";
const listeners = new Set<() => void>();

function read() {
  try {
    return localStorage.getItem(KEY) === VERSION;
  } catch {
    return true; // storage blocked: don't nag
  }
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** First-visit cookie notice. The site only uses essential sign-in cookies, so this informs rather than asks. */
export function CookieNotice() {
  const seen = useSyncExternalStore(subscribe, read, () => true);
  if (seen) return null;
  const dismiss = () => {
    try {
      localStorage.setItem(KEY, VERSION);
    } catch {}
    listeners.forEach((l) => l());
  };
  return (
    <div role="region" aria-label="Cookie notice" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border border-line bg-white p-4 shadow-lg sm:flex sm:items-center sm:gap-4 sm:p-5">
      <p className="text-sm text-ink">
        <span className="font-semibold">Cookies on CoachKhoj.</span> We use only essential cookies that keep coaches signed in. No advertising or tracking
        cookies; our visitor statistics are anonymous and cookie-free.{" "}
        <Link href="/privacy" className="font-semibold underline">
          Privacy policy
        </Link>
      </p>
      <button onClick={dismiss} className="mt-3 w-full shrink-0 rounded-xl bg-gold px-5 py-2 text-sm font-semibold text-ink hover:bg-gold-deep sm:mt-0 sm:w-auto">
        Got it
      </button>
    </div>
  );
}
