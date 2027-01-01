import { Icon } from "@/components/Icon";
import type { MatchAnalysis } from "@/lib/matches";

const minuteOf = (m: string) => {
  const [base, extra] = m.replace(/[^0-9+]/g, "").split("+").map(Number);
  return Math.min(95, (base || 0) + Math.min(extra || 0, 4) * 0.5);
};

/** Goals and red cards on a 0-90 minute bar, plus the top lessons, built from the match data. */
export function MatchVisual({ m }: { m: MatchAnalysis }) {
  const events = m.timeline.filter((e) => e.type === "goal" || e.type === "pen" || e.type === "red");
  const lessons = m.takeaways.slice(0, 3);
  if (!events.length && !lessons.length) return null;
  const sideName = (s: "home" | "away") => (s === "home" ? m.home_team : m.away_team);
  // Markers close together on the same side are staggered so they don't overlap.
  const last: Record<string, { left: number; lvl: number }> = {};
  const placed = events.map((e) => {
    const left = (minuteOf(e.minute) / 95) * 100;
    const prev = last[e.side];
    const lvl = prev && left - prev.left < 5 ? (prev.lvl + 1) % 2 : 0;
    last[e.side] = { left, lvl };
    return { e, left, lvl };
  });

  return (
    <section aria-label="Match in 30 seconds" className="mt-8">
      <span className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
        <Icon name="clock" className="h-3.5 w-3.5" /> Match in 30 seconds
      </span>

      {events.length > 0 && (
        <div className="mt-5 rounded-2xl border border-line p-4 sm:p-6">
          <div className="flex justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border border-ink bg-gold" />{m.home_team}</span>
            <span className="flex items-center gap-1.5">{m.away_team}<span className="h-3 w-3 rounded-full bg-ink" /></span>
          </div>
          <div className="relative mt-3 h-44">
            {/* home events above, away below */}
            <div className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-surface" />
            <div className="absolute top-1/2 h-4 w-px -translate-y-1/2 bg-muted" style={{ left: `${(45 / 95) * 100}%` }} />
            {placed.map(({ e, left, lvl }, i) => {
              const up = e.side === "home";
              const red = e.type === "red";
              return (
                <div key={i} className="absolute flex -translate-x-1/2 flex-col items-center" style={{ left: `${left}%`, ...(up ? { bottom: `calc(50% + ${lvl * 34}px)` } : { top: `calc(50% + ${lvl * 34}px)` }) }} title={`${e.minute} ${sideName(e.side)}: ${e.text}`}>
                  {!up && <span className="h-3 w-px bg-line" />}
                  <span
                    className={`flex h-7 items-center justify-center text-[10px] font-bold ${red ? "w-5 rounded-sm bg-brand-red text-white" : up ? "w-7 rounded-full border border-ink bg-gold" : "w-7 rounded-full bg-ink text-white"}`}
                    aria-label={`${red ? "Red card" : "Goal"} ${e.minute}, ${sideName(e.side)}`}
                  >
                    {red ? "" : <Icon name="ball" className="h-4 w-4" />}
                  </span>
                  <span className="text-[10px] font-semibold text-muted">{e.minute}</span>
                  {up && <span className="h-3 w-px bg-line" />}
                </div>
              );
            })}
          </div>
          <div className="relative mt-1 h-4 text-[10px] text-muted">
            <span className="absolute left-0">Kick-off</span>
            <span className="absolute -translate-x-1/2" style={{ left: `${(45 / 95) * 100}%` }}>Half-time</span>
            <span className="absolute right-0">Full time</span>
          </div>
        </div>
      )}

      {lessons.length > 0 && (
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {lessons.map((t, i) => (
            <li key={i} className="rounded-2xl bg-gold-soft p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold font-display text-lg font-bold">{i + 1}</span>
              <p className="mt-2 text-sm font-semibold leading-snug">{t}</p>
            </li>
          ))}
        </ul>
      )}
      <a href="#full" className="mt-4 inline-block text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4">
        Full breakdown with diagrams ↓
      </a>
    </section>
  );
}
