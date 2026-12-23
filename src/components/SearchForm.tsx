import { type City, type Sport, isEsports } from "@/lib/data";

export function SearchForm({
  sports,
  cities,
  defaults = {},
  compact = false,
}: {
  sports: Sport[];
  cities: City[];
  defaults?: { q?: string; sport?: string; city?: string; learning?: boolean };
  compact?: boolean;
}) {
  const field = "h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink outline-none focus:border-ink";
  return (
    <form
      action="/coaches"
      method="get"
      role="search"
      className={`grid gap-2 rounded-2xl border border-line bg-white p-2 shadow-sm ${compact ? "sm:grid-cols-[1fr_1fr_1.3fr_auto]" : "sm:grid-cols-[1fr_1fr_1.4fr_auto]"}`}
    >
      <label className="sr-only" htmlFor="sf-sport">Sport</label>
      <select id="sf-sport" name="sport" defaultValue={defaults.sport ?? ""} className={field}>
        <option value="">All sports</option>
        <optgroup label="Olympic sports">
          {sports
            .filter((s) => !isEsports(s))
            .map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
        </optgroup>
        <optgroup label="Esports">
          <option value="esports">Esports (online)</option>
        </optgroup>
      </select>
      <label className="sr-only" htmlFor="sf-city">City</label>
      <select id="sf-city" name="city" defaultValue={defaults.city ?? ""} className={field}>
        <option value="">All cities</option>
        {cities.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor="sf-q">Coach name or keyword</label>
      <input id="sf-q" name="q" type="search" defaultValue={defaults.q ?? ""} placeholder="Coach name, area or keyword" className={field} />
      <button type="submit" className="h-12 rounded-xl bg-gold px-6 text-sm font-semibold text-ink hover:bg-gold-deep">
        Search
      </button>
      <label className="flex items-center gap-2 px-2 pb-1 text-sm text-muted sm:col-span-full">
        <input type="checkbox" name="learning" value="1" defaultChecked={defaults.learning} className="h-4 w-4 accent-ink" />
        Only coaches who keep learning (CoachKhoj learning badge)
      </label>
    </form>
  );
}
