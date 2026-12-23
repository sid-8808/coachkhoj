"use client";

import { chooseLocale, useI18n } from "@/lib/i18n/client";
import { LOCALES, LOCALE_NAMES, isLocale } from "@/lib/i18n/config";

/** Language picker shown in the header and footer. The choice applies to the whole site and is remembered. */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, t } = useI18n();
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{t("Language")}</span>
      <span aria-hidden className="pointer-events-none absolute left-2.5 text-sm">
        🌐
      </span>
      <select
        value={lang}
        onChange={(e) => isLocale(e.target.value) && chooseLocale(e.target.value)}
        className={`appearance-none rounded-xl border border-line bg-white py-2.5 pl-8 text-sm font-semibold hover:border-ink ${compact ? "w-[6.5rem] pr-2" : "pr-3"}`}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
