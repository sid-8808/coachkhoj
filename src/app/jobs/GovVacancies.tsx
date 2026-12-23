import { Suspense } from "react";
import { VacancyLinks } from "./VacancyLinks";
import type { GovVacancy } from "@/lib/data";

const fmt = (d: string) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export function VacancyCards({ items, today }: { items: GovVacancy[]; today: string }) {
  return (
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((v) => {
          const notYet = v.opens_on != null && v.opens_on > today;
          const daysLeft = Math.round((Date.parse(`${v.closes_on}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 864e5);
          return (
            <li key={v.id} id={`v-${v.id}`} className="flex h-full scroll-mt-24 flex-col rounded-2xl border border-line p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-ink px-2.5 py-0.5 font-semibold text-white">{v.kind === "school" ? "School" : "Government"}</span>
                {v.rolling ? (
                  <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-semibold">Open all year</span>
                ) : notYet ? (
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
                {!v.rolling && (
                  <div>
                    <dt className="text-muted">Last date</dt>
                    <dd className="font-semibold">{fmt(v.closes_on)}</dd>
                  </div>
                )}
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
              <div className="mt-auto pt-4 text-sm">
                <Suspense fallback={null}>
                  <VacancyLinks id={v.id} school={v.kind === "school"} />
                </Suspense>
              </div>
            </li>
          );
        })}
      </ul>
  );
}
