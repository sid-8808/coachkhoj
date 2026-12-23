"use client";

import { useState } from "react";
import { inputCls } from "@/components/Forms";
import { ESPORTS_SPECIALTIES } from "@/lib/esports";

// Games, peak rank per game, specialties and hours coached, shown only for esports profiles.
export function EsportsFields({
  titles,
  selected,
  ranks,
  specialties,
  hours,
}: {
  titles: { slug: string; name: string }[];
  selected: string[];
  ranks: Record<string, string>;
  specialties: string[];
  hours: number | null;
}) {
  const [games, setGames] = useState<string[]>(selected);
  const toggle = (slug: string) => setGames((g) => (g.includes(slug) ? g.filter((x) => x !== slug) : [...g, slug]));

  return (
    <div className="grid gap-5 rounded-2xl bg-surface p-4">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Games you coach *</legend>
        <div className="flex flex-wrap gap-2">
          {titles.map((t) => (
            <label
              key={t.slug}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-gold-soft"
            >
              <input
                type="checkbox"
                name="esports_titles"
                value={t.slug}
                checked={games.includes(t.slug)}
                onChange={() => toggle(t.slug)}
                className="sr-only"
              />
              {t.name}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">
          Only recognised competitive titles. Real-money, betting and fantasy games can&apos;t be listed. City is optional if you coach
          online only.
        </p>
      </fieldset>

      {games.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Your peak rank</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {titles
              .filter((t) => games.includes(t.slug))
              .map((t) => (
                <label key={t.slug} className="grid gap-1.5 text-sm">
                  {t.name}
                  <input
                    name={`rank_${t.slug}`}
                    maxLength={40}
                    defaultValue={ranks[t.slug] ?? ""}
                    placeholder="e.g. Radiant, Conqueror, Challenger"
                    className={inputCls}
                  />
                </label>
              ))}
          </div>
          <p className="mt-2 text-xs text-muted">Be accurate: players will check. Leave blank if you don&apos;t play ranked.</p>
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2 text-sm font-medium">What you specialise in</legend>
        <div className="flex flex-wrap gap-2">
          {ESPORTS_SPECIALTIES.map(([v, l]) => (
            <label
              key={v}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-gold-soft"
            >
              <input type="checkbox" name="esports_specialties" value={v} defaultChecked={specialties.includes(v)} className="sr-only" />
              {l}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="grid max-w-xs gap-1.5 text-sm font-medium">
        Hours coached so far
        <input name="hours_coached" type="number" min={0} max={100000} defaultValue={hours ?? ""} className={inputCls} />
        <span className="text-xs font-normal text-muted">Total sessions you&apos;ve delivered, roughly.</span>
      </label>
    </div>
  );
}
