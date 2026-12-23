import type { GovVacancy } from "@/lib/data";

const fmt = (d: string) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export function GovVacancies({ items, today }: { items: GovVacancy[]; today: string }) {
  if (!items.length) return null;
  return (
    <section className="mt-14">
      <h2 className="font-display text-2xl font-semibold">Government coaching vacancies</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Open recruitments by government bodies and public universities. Apply on the official website: CoachKhoj only lists them. Each
        disappears after its last date.
      </p>
      <ul className="mt-5 grid gap-3 md:grid-cols-2">
        {items.map((v) => {
          const notYet = v.opens_on != null && v.opens_on > today;
          const daysLeft = Math.round((Date.parse(`${v.closes_on}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 864e5);
          return (
            <li key={v.id} className="flex h-full flex-col rounded-2xl border border-line p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-ink px-2.5 py-0.5 font-semibold text-white">Government</span>
                {notYet ? (
                  <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-semibold">Opens {fmt(v.opens_on!)}</span>
                ) : (
                  <span className={`rounded-full px-2.5 py-0.5 font-semibold ${daysLeft <= 7 ? "bg-brand-red text-white" : "bg-gold-soft"}`}>
                    {daysLeft <= 0 ? "Closes today" : `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`}
                  </span>
                )}
              </div>
              <p className="mt-3 font-semibold leading-tight">{v.title}</p>
              <p className="mt-1 text-sm text-muted">
                {v.body}
                {v.location ? ` · ${v.location}` : ""}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {v.posts != null && (
                  <div>
                    <dt className="text-muted">Posts</dt>
                    <dd className="font-semibold">{v.posts}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-muted">Last date</dt>
                  <dd className="font-semibold">{fmt(v.closes_on)}</dd>
                </div>
                {v.pay && (
                  <div className="col-span-2">
                    <dt className="text-muted">Pay</dt>
                    <dd className="font-semibold">{v.pay}</dd>
                  </div>
                )}
                {v.sports && (
                  <div className="col-span-2">
                    <dt className="text-muted">Sports</dt>
                    <dd className="font-semibold">{v.sports}</dd>
                  </div>
                )}
              </dl>
              {v.note && <p className="mt-3 text-xs text-muted">{v.note}</p>}
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-4 text-sm">
                <a href={v.apply_url} target="_blank" rel="nofollow noopener" className="rounded-xl bg-gold px-4 py-2 font-semibold text-ink hover:bg-gold-deep">
                  Official website
                </a>
                {v.source_url && v.source_url !== v.apply_url && (
                  <a href={v.source_url} target="_blank" rel="nofollow noopener" className="text-xs text-muted underline">
                    Where we found it
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-muted">Always check eligibility, fees and dates in the official notification before applying.</p>
    </section>
  );
}
