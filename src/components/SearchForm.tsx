import { type City, type Sport, isEsports } from "@/lib/data";
import { ESPORTS_ENABLED } from "@/lib/site";
import { getT, type Locale } from "@/lib/i18n";

export function SearchForm({
  sports,
  cities,
  defaults = {},
  compact = false,
  lang = "en",
}: {
  sports: Sport[];
  cities: City[];
  defaults?: { q?: string; sport?: string; city?: string; learning?: boolean };
  compact?: boolean;
  lang?: Locale;
}) {
  const t = getT(lang);
  const field = "h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink outline-none focus:border-ink";
  return (
    <form
      action="/coaches"
      method="get"
      role="search"
      className={`grid gap-2 rounded-2xl border border-line bg-white p-2 shadow-sm ${compact ? "sm:grid-cols-[1fr_1fr_1.3fr_auto]" : "sm:grid-cols-[1fr_1fr_1.4fr_auto]"}`}
    >
      <label className="sr-only" htmlFor="sf-sport">{t("Sport")}</label>
      <select id="sf-sport" name="sport" defaultValue={defaults.sport ?? ""} className={field}>
        <option value="">{t("All sports")}</option>
        <optgroup label={t("Olympic sports")}>
          {sports
            .filter((s) => !isEsports(s))
            .map((s) => (
              <option key={s.slug} value={s.slug}>
                {t(s.name)}
              </option>
            ))}
        </optgroup>
        {ESPORTS_ENABLED && (
        <optgroup label={t("Esports")}>
          <option value="esports">{t("Esports (online)")}</option>
        </optgroup>
        )}
      </select>
      <label className="sr-only" htmlFor="sf-city">{t("City")}</label>
      <select id="sf-city" name="city" defaultValue={defaults.city ?? ""} className={field}>
        <option value="">{t("All cities")}</option>
        {cities.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor="sf-q">{t("Coach name or keyword")}</label>
      <input id="sf-q" name="q" type="search" defaultValue={defaults.q ?? ""} placeholder={t("Coach name, area or keyword")} className={field} />
      <button type="submit" className="h-12 rounded-xl bg-gold px-6 text-sm font-semibold text-ink hover:bg-gold-deep">
        {t("Search")}
      </button>
      <label className="flex items-center gap-2 px-2 pb-1 text-sm text-muted sm:col-span-full">
        <input type="checkbox" name="learning" value="1" defaultChecked={defaults.learning} className="h-4 w-4 accent-ink" />
        {t("Only coaches who keep learning (CoachKhoj learning badge)")}
      </label>
    </form>
  );
}
