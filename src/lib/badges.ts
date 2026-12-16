// Learning badge rules. Keep in sync with public.recompute_learning_badge() in the database.
export type BadgeTier = "bronze" | "silver" | "gold";

export const TIERS: { tier: BadgeTier; label: string; total: number; safety: number; sport: number; rule: string }[] = [
  { tier: "bronze", label: "Bronze learner", total: 3, safety: 0, sport: 0, rule: "3 approved courses" },
  { tier: "silver", label: "Silver learner", total: 5, safety: 1, sport: 0, rule: "5 approved courses, including 1 safety course" },
  { tier: "gold", label: "Gold learner", total: 8, safety: 2, sport: 1, rule: "8 approved courses, including 2 safety and 1 sport-specific course" },
];

export const tierInfo = (t: BadgeTier) => TIERS.find((x) => x.tier === t)!;

export type BadgeCounts = { total: number; safety: number; sport: number };

export function currentTier(c: BadgeCounts): BadgeTier | null {
  let best: BadgeTier | null = null;
  for (const t of TIERS) if (c.total >= t.total && c.safety >= t.safety && c.sport >= t.sport) best = t.tier;
  return best;
}

/** What is still missing for the next tier, in plain words. */
export function nextStep(c: BadgeCounts): { label: string; missing: string[] } | null {
  const cur = currentTier(c);
  const next = TIERS[cur ? TIERS.findIndex((t) => t.tier === cur) + 1 : 0];
  if (!next) return null;
  const missing: string[] = [];
  if (c.total < next.total) missing.push(`${next.total - c.total} more approved course${next.total - c.total === 1 ? "" : "s"}`);
  if (c.safety < next.safety) missing.push(`${next.safety - c.safety} more safety & welfare course${next.safety - c.safety === 1 ? "" : "s"}`);
  if (c.sport < next.sport) missing.push(`${next.sport - c.sport} sport-specific course`);
  return { label: next.label, missing };
}
