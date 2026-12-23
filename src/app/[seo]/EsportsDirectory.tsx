"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { VerifiedBadge } from "@/components/ui";
import {
  ESPORTS_SPECIALTIES,
  specialtyLabel,
  type EsportsCoach,
} from "@/lib/esports";
import { formatFee } from "@/lib/site";

type Title = { slug: string; name: string };

const FEES = [
  ["any", "Any"],
  ["500", "≤ ₹500"],
  ["1000", "≤ ₹1,000"],
  ["2500", "≤ ₹2,500"],
] as const;
const HOURS = [
  ["any", "Any"],
  ["10", "10h+"],
  ["50", "50h+"],
  ["100", "100h+"],
] as const;
const NEW_DAYS = 30;

export function EsportsDirectory({
  coaches,
  titles,
}: {
  coaches: EsportsCoach[];
  titles: Title[];
}) {
  const [now] = useState(() => Date.now());
  const [game, setGame] = useState("all");
  const [lang, setLang] = useState("any");
  const [fee, setFee] = useState("any");
  const [hours, setHours] = useState("any");
  const [spec, setSpec] = useState<string[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const gameCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of coaches)
      for (const t of c.esports_titles) m.set(t, (m.get(t) ?? 0) + 1);
    return m;
  }, [coaches]);
  const languages = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of coaches)
      for (const l of c.languages) m.set(l, (m.get(l) ?? 0) + 1);
    return [...m.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([l]) => l);
  }, [coaches]);

  const shown = coaches.filter(
    (c) =>
      (game === "all" || c.esports_titles.includes(game)) &&
      (lang === "any" || c.languages.includes(lang)) &&
      (fee === "any" || (c.fee_min ?? c.fee_max ?? Infinity) <= Number(fee)) &&
      (hours === "any" || (c.hours_coached ?? 0) >= Number(hours)) &&
      spec.every((s) => c.esports_specialties.includes(s)) &&
      (!verifiedOnly || c.verified),
  );
  const filtered =
    game !== "all" ||
    lang !== "any" ||
    fee !== "any" ||
    hours !== "any" ||
    spec.length > 0 ||
    verifiedOnly;
  const reset = () => {
    setGame("all");
    setLang("any");
    setFee("any");
    setHours("any");
    setSpec([]);
    setVerifiedOnly(false);
  };
  const nameOf = (slug: string) =>
    titles.find((t) => t.slug === slug)?.name ?? slug;

  return (
    <div id="coaches" className="scroll-mt-24">
      {/* Game chips */}
      <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <div className="flex gap-2 sm:flex-wrap" role="group" aria-label="Game">
          <Chip on={game === "all"} onClick={() => setGame("all")}>
            All games <Count n={coaches.length} />
          </Chip>
          {titles.map((t) => (
            <Chip
              key={t.slug}
              on={game === t.slug}
              onClick={() => setGame(t.slug)}
            >
              {shortName(t.name)}{" "}
              {gameCounts.get(t.slug) ? (
                <Count n={gameCounts.get(t.slug)!} />
              ) : null}
            </Chip>
          ))}
        </div>
      </div>

      {/* Other filters: hidden until there are coaches to filter */}
      {coaches.length > 0 && (
        <div className="mt-4 grid gap-4 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Group label="Fee">
            {FEES.map(([v, l]) => (
              <Chip key={v} small on={fee === v} onClick={() => setFee(v)}>
                {l}
              </Chip>
            ))}
          </Group>
          <Group label="Hours coached">
            {HOURS.map(([v, l]) => (
              <Chip key={v} small on={hours === v} onClick={() => setHours(v)}>
                {l}
              </Chip>
            ))}
          </Group>
          <Group label="Language">
            <Chip small on={lang === "any"} onClick={() => setLang("any")}>
              Any
            </Chip>
            {languages.map((l) => (
              <Chip key={l} small on={lang === l} onClick={() => setLang(l)}>
                {l}
              </Chip>
            ))}
          </Group>
          <Group label="Trust">
            <Chip
              small
              on={verifiedOnly}
              onClick={() => setVerifiedOnly((v) => !v)}
            >
              Verified only
            </Chip>
          </Group>
          <div className="sm:col-span-2 lg:col-span-4">
            <Group label="Specialty">
              {ESPORTS_SPECIALTIES.map(([v, l]) => (
                <Chip
                  key={v}
                  small
                  on={spec.includes(v)}
                  onClick={() =>
                    setSpec((s) =>
                      s.includes(v) ? s.filter((x) => x !== v) : [...s, v],
                    )
                  }
                >
                  {l}
                </Chip>
              ))}
            </Group>
          </div>
        </div>
      )}

      {coaches.length > 0 && (
        <div
          className="mt-6 flex items-center justify-between text-sm text-muted"
          aria-live="polite"
        >
          <p>
            {shown.length} coach{shown.length === 1 ? "" : "es"}
            {game !== "all" ? ` for ${nameOf(game)}` : ""}
          </p>
          {filtered && (
            <button
              type="button"
              onClick={reset}
              className="font-semibold text-ink underline decoration-gold underline-offset-4"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {shown.length ? (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((c) => (
            <Card
              key={c.id}
              c={c}
              nameOf={nameOf}
              focus={game}
              isNew={
                !!c.published_at &&
                now - Date.parse(c.published_at) < NEW_DAYS * 864e5
              }
            />
          ))}
        </div>
      ) : (
        <div className="mt-3 rounded-2xl border border-dashed border-line p-10 text-center">
          <p className="font-display text-xl font-semibold">
            {coaches.length
              ? "No coach found"
              : "Be the first esports coach here"}
          </p>
          <p className="mt-2 text-sm text-muted">
            {coaches.length
              ? "Try widening your filters or choosing another game."
              : "Esports coaches are joining CoachKhoj now. List yourself free and get enquiries from players across India."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {coaches.length ? (
              <button
                type="button"
                onClick={reset}
                className="rounded-full border border-ink px-5 py-2.5 text-sm font-semibold"
              >
                Clear filters
              </button>
            ) : (
              <>
                <Link
                  href="/login?next=/dashboard"
                  className="rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep"
                >
                  Create a free coach profile
                </Link>
                <Link
                  href="/nominate"
                  className="rounded-full border border-ink px-5 py-2.5 text-sm font-semibold"
                >
                  Nominate a coach
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Card({
  c,
  nameOf,
  focus,
  isNew,
}: {
  c: EsportsCoach;
  nameOf: (s: string) => string;
  focus: string;
  isNew: boolean;
}) {
  const lead =
    focus !== "all" && c.esports_titles.includes(focus)
      ? focus
      : c.esports_titles[0];
  const fee = formatFee(c.fee_min, c.fee_max, c.fee_unit);
  const ranks = Object.entries(c.esports_ranks ?? {}).sort(([a], [b]) =>
    a === lead ? -1 : b === lead ? 1 : 0,
  );
  const blurb = c.headline || c.bio;
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-16px_rgba(0,0,0,0.35)]">
      <Link
        href={`/coach/${c.slug}`}
        className="relative block h-20 bg-ink"
        aria-label={`${c.full_name}'s profile`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(120%_140%_at_100%_0%,rgba(245,184,0,0.45),transparent_55%)]" />
        <p className="absolute bottom-2 left-24 right-3 truncate text-xs font-bold uppercase tracking-[0.14em] text-gold">
          {lead ? nameOf(lead) : "Esports"}
          {c.esports_titles.length > 1
            ? ` +${c.esports_titles.length - 1}`
            : ""}
        </p>
        <div className="absolute right-3 top-2 flex gap-1.5">
          {isNew && (
            <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-ink">
              New
            </span>
          )}
        </div>
      </Link>
      <div className="relative flex flex-1 flex-col px-4 pb-4">
        <div className="-mt-8 flex items-end gap-3">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-4 border-white bg-surface">
            {c.photo_url ? (
              <Image
                src={c.photo_url}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <span className="grid h-full w-full place-items-center font-display text-lg font-semibold text-muted">
                {initials(c.full_name)}
              </span>
            )}
          </div>
          {c.rating != null && c.reviews > 0 && (
            <p className="mb-1 ml-auto text-sm font-semibold">
              <span className="text-gold-deep">★</span>{" "}
              {Number(c.rating).toFixed(1)}
              <span className="font-normal text-muted"> ({c.reviews})</span>
            </p>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h3 className="font-display text-lg font-semibold leading-tight">
            <Link href={`/coach/${c.slug}`} className="hover:underline">
              {c.full_name}
            </Link>
          </h3>
          {c.verified && <VerifiedBadge small />}
        </div>
        {blurb && (
          <p className="mt-1.5 line-clamp-2 text-sm text-muted">{blurb}</p>
        )}

        {ranks.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {ranks.slice(0, 3).map(([g, r]) => (
              <li
                key={g}
                className="rounded-md bg-ink px-2 py-1 text-[11px] font-semibold text-white"
              >
                <span className="text-gold">{shortName(nameOf(g))}</span> · {r}
              </li>
            ))}
          </ul>
        )}
        {c.esports_specialties.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {c.esports_specialties.slice(0, 4).map((s) => (
              <li
                key={s}
                className="rounded-full border border-line px-2 py-0.5 text-[11px]"
              >
                {specialtyLabel(s)}
              </li>
            ))}
          </ul>
        )}

        <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 text-xs">
          <Stat label="Fee" value={fee ?? "Ask"} />
          <Stat
            label="Coached"
            value={
              c.hours_coached != null
                ? `${c.hours_coached}h`
                : c.years_experience != null
                  ? `${c.years_experience} yrs`
                  : "–"
            }
          />
          <Stat
            label="Speaks"
            value={c.languages.slice(0, 2).join(", ") || "–"}
          />
        </dl>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <Link
            href={`/coach/${c.slug}`}
            className="rounded-full border border-ink py-2 text-center text-sm font-semibold hover:bg-surface"
          >
            Profile
          </Link>
          <Link
            href={`/coach/${c.slug}#contact`}
            className="rounded-full bg-gold py-2 text-center text-sm font-semibold text-ink hover:bg-gold-deep"
          >
            Send enquiry
          </Link>
        </div>
      </div>
    </article>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted">{label}</dt>
      <dd className="truncate font-semibold">{value}</dd>
    </div>
  );
}

function Group({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
        {label}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Chip({
  on,
  onClick,
  small,
  children,
}: {
  on: boolean;
  onClick: () => void;
  small?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full border font-semibold transition ${small ? "px-3 py-1 text-xs" : "px-4 py-2 text-sm"} ${
        on
          ? "border-ink bg-ink text-white"
          : "border-line bg-white hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Count({ n }: { n: number }) {
  return <span className="ml-1 opacity-60">{n}</span>;
}

function shortName(name: string) {
  return name
    .replace(/ \(.*\)$/, "")
    .replace(/: Bang Bang$/, "")
    .replace(/^The /, "");
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}
