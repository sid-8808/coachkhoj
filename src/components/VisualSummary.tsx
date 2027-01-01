import { Icon } from "@/components/Icon";

export type PostVisual = {
  points?: { icon: string; title: string; text: string }[];
  stat?: { value: string; label: string };
  steps?: { title: string; items: string[] };
  do?: string[];
  dont?: string[];
  timeline?: { year: string; text: string }[];
};

export const readingMinutes = (md: string) => Math.max(1, Math.round(md.split(/\s+/).length / 200));

/** The "get it in 30 seconds" block at the top of an article. All graphics are our own. */
export function VisualSummary({ v, minutes, fullLabel = "full guide" }: { v: PostVisual; minutes: number; fullLabel?: string }) {
  const hasDo = (v.do?.length ?? 0) + (v.dont?.length ?? 0) > 0;
  return (
    <section aria-label="Summary" className="mt-8">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-white">
          <Icon name="clock" className="h-3.5 w-3.5" /> 30-second summary
        </span>
        <a href="#full" className="rounded-full border border-line px-3 py-1 text-muted hover:border-ink">
          {minutes} min {fullLabel} ↓
        </a>
      </div>

      {v.stat && (
        <div className="mt-5 flex items-center gap-5 rounded-2xl bg-ink p-6 text-white">
          <p className="shrink-0 whitespace-nowrap font-display text-4xl font-bold text-gold sm:text-6xl">{v.stat.value}</p>
          <p className="text-base text-white/85 sm:text-lg">{v.stat.label}</p>
        </div>
      )}

      {v.points && v.points.length > 0 && (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {v.points.map((p, i) => (
            <li key={i} className="flex gap-3 rounded-2xl border border-line p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-ink">
                <Icon name={p.icon} />
              </span>
              <span>
                <span className="block font-semibold leading-snug">{p.title}</span>
                <span className="mt-0.5 block text-sm text-muted">{p.text}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {v.steps && v.steps.items.length > 0 && (
        <div className="mt-5 rounded-2xl bg-surface p-5">
          <p className="font-display text-xl font-semibold">{v.steps.title}</p>
          <ol className="mt-4 grid gap-3 sm:grid-flow-col sm:auto-cols-fr">
            {v.steps.items.map((s, i) => (
              <li key={i} className="relative flex gap-3 sm:flex-col sm:gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold font-display text-lg font-bold">{i + 1}</span>
                <span className="text-sm leading-snug">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {v.timeline && v.timeline.length > 0 && (
        <ol className="mt-5 border-l-2 border-gold pl-5">
          {v.timeline.map((t, i) => (
            <li key={i} className="relative pb-4 last:pb-0">
              <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-gold ring-2 ring-gold" />
              <span className="font-display text-lg font-semibold">{t.year}</span>
              <span className="ml-2 text-sm">{t.text}</span>
            </li>
          ))}
        </ol>
      )}

      {hasDo && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {v.do && v.do.length > 0 && (
            <div className="rounded-2xl border-2 border-[#2f7d43]/30 bg-[#2f7d43]/5 p-4">
              <p className="flex items-center gap-2 font-semibold text-[#2f7d43]">
                <Icon name="check" className="h-5 w-5" /> Do
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {v.do.map((d, i) => (
                  <li key={i}>✓ {d}</li>
                ))}
              </ul>
            </div>
          )}
          {v.dont && v.dont.length > 0 && (
            <div className="rounded-2xl border-2 border-brand-red/25 bg-brand-red/5 p-4">
              <p className="flex items-center gap-2 font-semibold text-brand-red">
                <Icon name="alert" className="h-5 w-5" /> Avoid
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {v.dont.map((d, i) => (
                  <li key={i}>✕ {d}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function FullTextDivider({ label }: { label: string }) {
  return (
    <div id="full" className="mt-12 flex scroll-mt-24 items-center gap-3">
      <span className="h-px flex-1 bg-line" />
      <span className="text-xs font-bold tracking-[0.2em] text-muted uppercase">{label}</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
