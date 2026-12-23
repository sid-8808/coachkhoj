"use client";

import { useT } from "@/lib/i18n/client";

/** Translates English UI text in the visitor's language. Usable inside server and client components. */
export function T({ children, vars }: { children: string; vars?: Record<string, string | number> }) {
  return <>{useT()(children, vars)}</>;
}
