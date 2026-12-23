"use client";

import { Suspense } from "react";
import type { GovVacancy } from "@/lib/data";
import { getVacancyDetails, type VacancyDetails } from "./actions";
import { CoachGate } from "./CoachGate";

const fmt = (d: string) =>
  new Date(`${d}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export function VacancyCards({ items, today }: { items: GovVacancy[]; today: string }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {items.map((v) => {
        const notYet = v.opens_on != null && v.opens_on > today;
        const daysLeft = Math.round((Date.parse(`${v.closes_on}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 864e5);
        const school = v.kind === "school";
        return (
          <li key={v.id} id={`v-${v.id}`} className="flex h-full scroll-mt-24 flex-col rounded-2xl border border-line p-5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-ink px-2.5 py-0.5 font-semibold text-white">{school ? "School" : "Government"}</span>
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
            {!v.rolling && <p className="mt-2 text-xs text-muted">Last date: {fmt(v.closes_on)}</p>}
            <div className="mt-auto pt-4">
              <Suspense fallback={null}>
                <CoachGate<Extract<VacancyDetails, { status: "ok" }>>
                  label="View details (coaches only)"
                  load={() => getVacancyDetails(v.id)}
                  next={`/jobs?open=${v.id}`}
                  autoKey={v.id}
                  render={(d) => (
                    <div className="grid gap-3 text-sm">
                      <dl className="grid grid-cols-2 gap-2 text-xs">
                        {d.posts != null && (
                          <div>
                            <dt className="text-muted">Posts</dt>
                            <dd className="font-semibold">{d.posts}</dd>
                          </div>
                        )}
                        {d.pay && (
                          <div className="col-span-2">
                            <dt className="text-muted">Pay</dt>
                            <dd className="font-semibold">{d.pay}</dd>
                          </div>
                        )}
                        {d.sports && (
                          <div className="col-span-2">
                            <dt className="text-muted">Sports</dt>
                            <dd className="font-semibold">{d.sports}</dd>
                          </div>
                        )}
                      </dl>
                      {d.note && <p className="text-xs text-muted">{d.note}</p>}
                      <div className="flex flex-wrap items-center gap-3">
                        <a href={d.apply} target="_blank" rel="nofollow noopener" className="rounded-xl bg-gold px-4 py-2 font-semibold text-ink hover:bg-gold-deep">
                          {school ? "Apply on school website" : "Official website"} ↗
                        </a>
                        {d.source && d.source !== d.apply && (
                          <a href={d.source} target="_blank" rel="nofollow noopener" className="text-xs text-muted underline">
                            Where we found it
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                />
              </Suspense>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
