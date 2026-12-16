import { tierInfo, type BadgeTier } from "@/lib/badges";

const RING: Record<BadgeTier, number> = { bronze: 1 / 3, silver: 2 / 3, gold: 1 };

/** Trust-ring style badge (gold ring = trust indicator, per the design system). */
export function LearningBadge({ tier, size = "sm" }: { tier: BadgeTier; size?: "sm" | "lg" }) {
  const info = tierInfo(tier);
  const d = size === "lg" ? 44 : 16;
  const r = 15;
  const c = 2 * Math.PI * r;
  const ring = (
    <svg viewBox="0 0 36 36" width={d} height={d} aria-hidden="true" className="shrink-0 -rotate-90">
      <circle cx="18" cy="18" r={r} fill="none" stroke="#EBEBEB" strokeWidth="4" />
      <circle cx="18" cy="18" r={r} fill="none" stroke="#F5B800" strokeWidth="4" strokeDasharray={`${c * RING[tier]} ${c}`} strokeLinecap="round" />
    </svg>
  );
  if (size === "lg") {
    return (
      <span className="inline-flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3">
        {ring}
        <span>
          <span className="block text-sm font-semibold text-ink">{info.label}</span>
          <span className="block text-xs text-muted">{info.rule}</span>
        </span>
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2 py-0.5 text-[11px] font-semibold text-ink"
      title={`${info.label}: ${info.rule} from the CoachKhoj Learn page`}
    >
      {ring}
      {info.label}
    </span>
  );
}
