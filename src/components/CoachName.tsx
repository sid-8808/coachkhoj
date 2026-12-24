"use client";

import { useI18n } from "@/lib/i18n/client";

export type NameLocal = Partial<Record<"hi" | "mr" | "ta" | "te" | "kn" | "bn", string>> | null | undefined;

/** Coach name in the visitor's script when we have it; English otherwise. `withEnglish` adds the English spelling underneath. */
export function CoachName({ en, local, withEnglish = false }: { en: string; local?: NameLocal; withEnglish?: boolean }) {
  const { lang } = useI18n();
  const shown = lang !== "en" ? local?.[lang] : undefined;
  if (!shown) return <>{en}</>;
  return (
    <>
      <span lang={lang}>{shown}</span>
      {withEnglish && <span className="mt-1 block font-sans text-base font-normal text-muted">{en}</span>}
    </>
  );
}
