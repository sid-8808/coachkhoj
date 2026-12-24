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
