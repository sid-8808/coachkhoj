import type { Diagram } from "@/lib/matches";

// Our own schematic pitch drawing. Coordinates are 0-100 on both axes; the home team attacks to the right.
const W = 105;
const H = 68;
const sx = (x: number) => (Math.min(100, Math.max(0, x)) / 100) * W;
const sy = (y: number) => (Math.min(100, Math.max(0, y)) / 100) * H;

const ARROW = {
  pass: { stroke: "#ffffff", dash: undefined, marker: "ck-head-white" },
  run: { stroke: "#f5b800", dash: "2 1.5", marker: "ck-head-gold" },
  press: { stroke: "#ff6b5a", dash: "0.6 1.2", marker: "ck-head-red" },
} as const;

export function PitchDiagram({ d, home, away }: { d: Diagram; home: string; away: string }) {
  return (
    <figure className="my-6">
      <svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} role="img" aria-label={d.caption} className="w-full rounded-xl bg-[#2f7d43]">
        <defs>
          {Object.entries({ "ck-head-white": "#ffffff", "ck-head-gold": "#f5b800", "ck-head-red": "#ff6b5a" }).map(([id, c]) => (
            <marker key={id} id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={c} />
            </marker>
          ))}
        </defs>
        {/* stripes */}
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={i * 15} y={0} width={7.5} height={H} fill="#ffffff" opacity={0.04} />
        ))}
        <g fill="none" stroke="#ffffff" strokeOpacity={0.75} strokeWidth={0.35}>
          <rect x={0} y={0} width={W} height={H} />
          <line x1={W / 2} y1={0} x2={W / 2} y2={H} />
          <circle cx={W / 2} cy={H / 2} r={9.15} />
          <rect x={0} y={(H - 40.3) / 2} width={16.5} height={40.3} />
          <rect x={W - 16.5} y={(H - 40.3) / 2} width={16.5} height={40.3} />
          <rect x={0} y={(H - 18.3) / 2} width={5.5} height={18.3} />
          <rect x={W - 5.5} y={(H - 18.3) / 2} width={5.5} height={18.3} />
        </g>
        {d.zones?.map((z, i) => (
          <g key={`z${i}`}>
            <rect x={sx(z.x)} y={sy(z.y)} width={sx(z.w)} height={sy(z.h)} fill="#f5b800" fillOpacity={0.22} stroke="#f5b800" strokeWidth={0.3} strokeDasharray="1 1" rx={1} />
            {z.label && (
              <text x={sx(z.x) + 1} y={sy(z.y) + 3} fontSize={2.6} fill="#ffffff" fontWeight={700}>
                {z.label}
              </text>
            )}
          </g>
        ))}
        {d.arrows?.map((a, i) => {
          const s = ARROW[a.kind];
          return (
            <line key={`a${i}`} x1={sx(a.from[0])} y1={sy(a.from[1])} x2={sx(a.to[0])} y2={sy(a.to[1])} stroke={s.stroke} strokeWidth={0.55} strokeDasharray={s.dash} markerEnd={`url(#${s.marker})`} />
          );
        })}
        {d.players?.map((p, i) => (
          <g key={`p${i}`}>
            <circle cx={sx(p.x)} cy={sy(p.y)} r={2.1} fill={p.side === "home" ? "#f5b800" : "#1a1a1a"} stroke="#ffffff" strokeWidth={0.35} />
            {p.label && (
              <text x={sx(p.x)} y={sy(p.y) + 0.9} textAnchor="middle" fontSize={2.2} fontWeight={700} fill={p.side === "home" ? "#1a1a1a" : "#ffffff"}>
                {p.label}
              </text>
            )}
          </g>
        ))}
      </svg>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span>{d.caption}</span>
        <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full border border-ink bg-gold" />{home}</span>
        <span className="inline-flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-full bg-ink" />{away}</span>
        <span>White = pass · Gold dashes = run · Red dots = press</span>
        <span>Illustration, not exact player positions.</span>
      </figcaption>
    </figure>
  );
}
