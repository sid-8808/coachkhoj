import Link from "next/link";
import { getT, type Locale } from "@/lib/i18n";

const TABS = [
  { key: "courses", href: "/learn", label: "Courses" },
  { key: "matches", href: "/match-analysis", label: "Match analysis" },
  { key: "guides", href: "/blog", label: "Guides" },
] as const;

/** Sub-navigation for the Learn hub: courses, match analysis and guides. */
export function LearnTabs({ active, lang = "en" }: { active: (typeof TABS)[number]["key"]; lang?: Locale }) {
  const t = getT(lang);
  return (
    <nav aria-label={t("Learn")} className="mb-8 flex gap-1 overflow-x-auto border-b border-line">
      {TABS.map((x) => (
        <Link
          key={x.key}
          href={x.href}
          aria-current={active === x.key ? "page" : undefined}
          className={`-mb-px shrink-0 border-b-2 px-4 py-2.5 text-sm font-semibold ${active === x.key ? "border-gold text-ink" : "border-transparent text-muted hover:text-ink"}`}
        >
          {t(x.label)}
        </Link>
      ))}
    </nav>
  );
}
