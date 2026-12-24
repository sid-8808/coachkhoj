import "server-only";
import names from "@/lib/i18n/coach-names.json";

type Named = { full_name: string; name_local?: Record<string, string> | null };
const MAP = names as Record<string, Record<string, string>>;

/**
 * Adds the coach's name in other scripts. Names the coach saved themselves win;
 * otherwise we use CoachKhoj's transliteration of the English spelling.
 */
export function withLocalName<T extends Named>(c: T): T {
  const auto = MAP[c.full_name];
  if (!auto && !c.name_local) return c;
  return { ...c, name_local: { ...(auto ?? {}), ...(c.name_local ?? {}) } };
}

/** CoachKhoj's own transliteration of an English name, if we have one. */
export const autoLocalNames = (fullName: string): Record<string, string> | null => MAP[fullName] ?? null;

/** English names whose script spelling contains the text (for searching in Hindi, Tamil and so on). */
export function namesMatching(q: string, limit = 30): string[] {
  const needle = q.trim();
  if (needle.length < 2) return [];
  const out: string[] = [];
  for (const [en, scripts] of Object.entries(MAP)) {
    if (Object.values(scripts).some((v) => v.includes(needle))) out.push(en);
    if (out.length >= limit) break;
  }
  return out;
}
