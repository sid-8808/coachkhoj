"use client";

import { createContext, useContext, useMemo } from "react";
import { DEFAULT_LOCALE, LOCALE_COOKIE, type Locale } from "./config";
import { makeT, type Dict, type T } from "./index";

const Ctx = createContext<{ lang: Locale; t: T }>({ lang: DEFAULT_LOCALE, t: (s) => s });

export function I18nProvider({ lang, dict, children }: { lang: Locale; dict: Dict; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang, t: makeT(dict) }), [lang, dict]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
export const useT = () => useContext(Ctx).t;

/** Remember the language for a year, then reload so every part of the page switches. */
export function chooseLocale(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  const { pathname, search, hash } = window.location;
  // Drop any /hi-style prefix so the cookie decides.
  const bare = pathname.replace(/^\/(en|hi|mr|ta|te|kn|bn)(?=\/|$)/, "") || "/";
  window.location.assign(bare + search + hash);
}
