"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { EMPLOYMENT, employmentLabel, orgTypeLabel, payLabel, type OpenJob } from "@/lib/orgs";

export function JobsBrowser({ jobs, compact = false }: { jobs: OpenJob[]; compact?: boolean }) {
  const [sport, setSport] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  const sports = useMemo(() => [...new Set(jobs.map((j) => j.sport).filter(Boolean))] as string[], [jobs]);
  const cities = useMemo(() => [...new Set(jobs.map((j) => j.city).filter(Boolean))] as string[], [jobs]);
  const shown = jobs.filter((j) => (!sport || j.sport === sport) && (!city || j.city === city) && (!type || j.employment === type));
  const sel = "rounded-xl border border-line bg-white px-3 py-2 text-sm";

  if (!jobs.length)
    return (
      <div className="rounded-2xl border border-dashed border-line p-6 text-center">
        <p className="font-semibold">No jobs from verified academies or clubs yet</p>
        <p className="mt-1 text-sm text-muted">Organisations are joining now. Run an academy or club? Post a job free.</p>
      </div>
    );

  return (
    <div>
      <div className={`flex flex-wrap gap-2 ${compact ? "hidden" : ""}`}>
        <select aria-label="Sport" value={sport} onChange={(e) => setSport(e.target.value)} className={sel}>
          <option value="">All sports</option>
          {sports.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select aria-label="City" value={city} onChange={(e) => setCity(e.target.value)} className={sel}>
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)} className={sel}>
          <option value="">All types</option>
          {EMPLOYMENT.map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </div>
      <p className={`mt-4 text-sm text-muted ${compact ? "hidden" : ""}`} aria-live="polite">
        {shown.length} job{shown.length === 1 ? "" : "s"}
      </p>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {shown.map((j) => (
          <li key={j.id}>
            <Link href={`/jobs/${j.id}`} className="flex h-full gap-4 rounded-2xl border border-line p-5 hover:border-ink">
              <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface font-semibold text-muted">
                {j.org_logo ? <Image src={j.org_logo} alt="" width={48} height={48} className="h-12 w-12 object-cover" /> : j.org_name[0]}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold leading-tight">{j.title}</span>
                <span className="mt-0.5 block text-sm text-muted">
                  {j.org_name} · {orgTypeLabel(j.org_type)}
                </span>
                <span className="mt-2 flex flex-wrap gap-1.5 text-xs">
                  {[employmentLabel(j.employment), j.sport, [j.area, j.city].filter(Boolean).join(", ")].filter(Boolean).map((t) => (
                    <span key={t} className="rounded-full border border-line px-2 py-0.5">
                      {t}
                    </span>
                  ))}
                </span>
                <span className="mt-2 block text-sm font-semibold">{payLabel(j.pay_min, j.pay_max, j.pay_unit)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
