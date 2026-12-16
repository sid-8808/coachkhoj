// Original line-art illustrations per sport, drawn in brand ink on the light surface.
// No photos, no licensing. Gold/red are deliberately not used (reserved for CTAs / logo).
import type { ReactNode } from "react";

const INK = "#1A1A1A";
const LINE = "#D6D6D6";
const SURFACE = "#F8F8F8";

type Field = "court" | "pitch" | "track" | "water" | "mat" | "range" | "road" | "plain";

// Each glyph is drawn in a 120x120 box.
const G: Record<string, ReactNode> = {
  ball: <circle cx="60" cy="60" r="34" />,
  football: (
    <>
      <circle cx="60" cy="60" r="36" />
      <path d="M60 44l15 11-6 18H51l-6-18z" fill={INK} />
      <path d="M60 44V25M75 55l17-6M69 73l11 15M51 73L40 88M45 55l-17-6" />
    </>
  ),
  cricket: (
    <>
      <path d="M30 95l42-62a6 6 0 0 1 10 6L40 101z" />
      <path d="M30 95l-8 12M26 99l8 6" />
      <circle cx="88" cy="88" r="12" />
      <path d="M79 80c6 4 12 11 17 17" strokeDasharray="3 3" />
    </>
  ),
  hockey: (
    <>
      <path d="M78 14L52 86c-3 9-14 12-24 8" strokeWidth="5" />
      <circle cx="84" cy="92" r="8" fill={INK} />
    </>
  ),
  badminton: (
    <>
      <circle cx="60" cy="88" r="12" fill={INK} />
      <path d="M50 80L28 26M60 76V20M70 80l22-54M28 26q32-10 64 0M36 46q24-7 48 0" />
    </>
  ),
  tennis: (
    <>
      <ellipse cx="54" cy="46" rx="26" ry="32" transform="rotate(-30 54 46)" />
      <path d="M68 72l22 34" strokeWidth="6" />
      <path d="M38 30l34 28M32 44l34 28M46 22l30 26M30 58l24 20" strokeWidth="1.5" />
      <circle cx="94" cy="36" r="10" />
    </>
  ),
  squash: (
    <>
      <path d="M44 14c20-4 38 10 36 32-2 16-12 26-20 30L52 76c-10-6-20-20-18-38 1-12 4-22 10-24z" />
      <path d="M56 76l-2 34" strokeWidth="7" />
      <path d="M40 30l34 16M36 46l40 14M42 62l28 8M52 16l-6 56M64 18l-4 58M74 28l-6 44" strokeWidth="1.5" />
      <circle cx="94" cy="94" r="7" fill={INK} />
    </>
  ),
  "table-tennis": (
    <>
      <circle cx="54" cy="50" r="28" fill={INK} />
      <path d="M70 72l18 22" strokeWidth="9" />
      <circle cx="96" cy="34" r="7" />
    </>
  ),
  basketball: (
    <>
      <circle cx="60" cy="60" r="36" />
      <path d="M24 60h72M60 24v72M34 34c12 14 12 38 0 52M86 34c-12 14-12 38 0 52" />
    </>
  ),
  volleyball: (
    <>
      <circle cx="60" cy="60" r="36" />
      <path d="M60 24c-6 18-2 30 0 36s-18 22-34 18M60 60c14 2 28 14 30 26M60 60c10-12 26-16 34-12" />
    </>
  ),
  rugby: (
    <>
      <ellipse cx="60" cy="60" rx="40" ry="24" transform="rotate(-30 60 60)" />
      <path d="M44 66l32-18M52 52l6 8M60 48l6 8M68 44l6 8" />
    </>
  ),
  baseball: (
    <>
      <circle cx="46" cy="70" r="26" />
      <path d="M30 50c8 8 8 32 0 40M62 50c-8 8-8 32 0 40" strokeDasharray="3 3" />
      <path d="M70 52l30-38" strokeWidth="8" />
    </>
  ),
  golf: (
    <>
      <path d="M50 104V16" />
      <path d="M50 16l36 12-36 12" fill={INK} />
      <circle cx="80" cy="96" r="9" />
      <path d="M30 104h60" />
    </>
  ),
  boxing: (
    <>
      <path d="M34 50c0-18 14-30 32-30s30 12 30 30v18c0 10-8 18-18 18H52c-10 0-18-8-18-18z" />
      <path d="M34 56c-8 0-12 6-12 12s6 12 14 10M44 86v18h40V86" />
    </>
  ),
  belt: (
    <>
      <path d="M12 54h96M12 66h96" />
      <rect x="50" y="48" width="20" height="24" rx="3" fill={INK} />
      <path d="M54 72l-12 34M66 72l12 34" strokeWidth="5" />
    </>
  ),
  wrestling: (
    <>
      <circle cx="60" cy="60" r="40" />
      <circle cx="60" cy="60" r="12" />
      <path d="M42 60h-30M78 60h30" />
    </>
  ),
  archery: (
    <>
      <circle cx="54" cy="62" r="38" />
      <circle cx="54" cy="62" r="25" />
      <circle cx="54" cy="62" r="11" fill={INK} />
      <path d="M54 62L110 12M100 12h10v10" />
    </>
  ),
  shooting: (
    <>
      <circle cx="60" cy="60" r="38" />
      <circle cx="60" cy="60" r="22" />
      <circle cx="60" cy="60" r="6" fill={INK} />
      <path d="M60 10v24M60 86v24M10 60h24M86 60h24" />
    </>
  ),
  athletics: (
    <>
      <circle cx="72" cy="22" r="9" fill={INK} />
      <path d="M66 34L52 62l18 14-8 30M52 62L32 76M60 44l22 8 10-12M60 44L40 40l-12 10" strokeWidth="5" />
    </>
  ),
  javelin: (
    <>
      <path d="M10 98L110 22" strokeWidth="4" />
      <path d="M110 22l-14 2 6 6z" fill={INK} />
      <path d="M44 72l8 6" strokeWidth="8" />
    </>
  ),
  swimming: (
    <>
      <circle cx="34" cy="46" r="9" fill={INK} />
      <path d="M44 52l26-10 24 12M70 42l14-18" strokeWidth="5" />
      <path d="M8 74q13-10 26 0t26 0 26 0 26 0M8 92q13-10 26 0t26 0 26 0 26 0" />
    </>
  ),
  rowing: (
    <>
      <path d="M14 80h92l-10 12H24z" />
      <path d="M30 40l60 60M84 94l12 12" strokeWidth="5" />
      <path d="M8 104q13-8 26 0t26 0 26 0 26 0" />
    </>
  ),
  sailing: (
    <>
      <path d="M60 14v72M60 18l38 60H60zM56 26L26 78h30z" />
      <path d="M24 88h72l-8 12H32z" fill={INK} />
      <path d="M8 108q13-8 26 0t26 0 26 0 26 0" />
    </>
  ),
  cycling: (
    <>
      <circle cx="30" cy="78" r="22" />
      <circle cx="92" cy="78" r="22" />
      <path d="M30 78l20-36h30l12 36M50 42l18 36h24M46 34h12M80 42l-4-12h10" />
    </>
  ),
  weightlifting: (
    <>
      <path d="M16 60h88" strokeWidth="5" />
      <rect x="22" y="34" width="10" height="52" rx="2" fill={INK} />
      <rect x="36" y="42" width="7" height="36" rx="2" fill={INK} />
      <rect x="88" y="34" width="10" height="52" rx="2" fill={INK} />
      <rect x="77" y="42" width="7" height="36" rx="2" fill={INK} />
    </>
  ),
  gymnastics: (
    <>
      <path d="M38 8v52M82 8v52" />
      <circle cx="38" cy="76" r="16" strokeWidth="5" />
      <circle cx="82" cy="76" r="16" strokeWidth="5" />
    </>
  ),
  fencing: (
    <>
      <path d="M18 102L100 20M102 102L20 20" />
      <path d="M26 82l14 14M94 82L80 96" strokeWidth="6" />
      <circle cx="100" cy="20" r="3" fill={INK} />
      <circle cx="20" cy="20" r="3" fill={INK} />
    </>
  ),
  skating: (
    <>
      <path d="M30 20h28v34l30 12c6 2 8 8 8 14H30z" />
      <path d="M22 96h84M38 80v16M84 80v16" />
    </>
  ),
  climbing: (
    <>
      <path d="M28 30c6-6 16-2 14 6s-14 8-14-6zM70 18c8-2 14 6 8 12s-16-4-8-12zM56 58c8-4 18 4 12 12s-18 0-12-12zM88 66c6-2 12 4 8 10s-14 0-8-10zM34 86c8-4 16 4 10 10s-18 0-10-10z" fill={INK} />
      <path d="M60 4v112" strokeDasharray="4 5" />
    </>
  ),
  "horse-riding": (
    <>
      <path d="M38 100V56a22 22 0 0 1 44 0v44" strokeWidth="10" />
      <path d="M38 70h6M38 84h6M76 70h6M76 84h6" stroke={SURFACE} strokeWidth="3" />
    </>
  ),
  handball: (
    <>
      <path d="M14 104V24h92v80" />
      <path d="M14 44h92M14 64h92M14 84h92M34 24v80M54 24v80M74 24v80M94 24v80" strokeWidth="1" />
      <circle cx="72" cy="70" r="16" fill={SURFACE} />
      <path d="M58 64c8 2 20 2 28 0M64 56c4 6 4 22 0 28" />
    </>
  ),
  whistle: (
    <>
      <path d="M26 54h52l18-12v20c0 18-14 32-32 32H52c-14 0-26-12-26-26z" />
      <circle cx="56" cy="72" r="8" fill={INK} />
      <path d="M26 54v-14h22" />
    </>
  ),
};

const SPORT_GLYPH: Record<string, string> = {
  cricket: "cricket", football: "football", hockey: "hockey", "ice-hockey": "hockey", badminton: "badminton",
  tennis: "tennis", squash: "squash", "table-tennis": "table-tennis", basketball: "basketball", volleyball: "volleyball",
  rugby: "rugby", baseball: "baseball", softball: "baseball", golf: "golf", boxing: "boxing", wrestling: "wrestling",
  judo: "belt", karate: "belt", taekwondo: "belt", archery: "archery", shooting: "shooting", athletics: "athletics",
  javelin: "javelin", swimming: "swimming", rowing: "rowing", sailing: "sailing", cycling: "cycling",
  weightlifting: "weightlifting", gymnastics: "gymnastics", fencing: "fencing", skating: "skating", climbing: "climbing",
  "horse-riding": "horse-riding", handball: "handball",
};

const SPORT_FIELD: Record<string, Field> = {
  cricket: "pitch", football: "pitch", hockey: "pitch", "ice-hockey": "court", rugby: "pitch", baseball: "pitch", softball: "pitch", golf: "pitch",
  badminton: "court", tennis: "court", squash: "court", "table-tennis": "court", basketball: "court", volleyball: "court", handball: "court",
  athletics: "track", javelin: "track", cycling: "road", "horse-riding": "road", skating: "road",
  swimming: "water", rowing: "water", sailing: "water",
  boxing: "mat", wrestling: "mat", judo: "mat", karate: "mat", taekwondo: "mat", gymnastics: "mat", fencing: "mat", weightlifting: "mat",
  archery: "range", shooting: "range", climbing: "plain",
};

export function sportGlyphKey(slug?: string | null) {
  return (slug && SPORT_GLYPH[slug]) || "whistle";
}

function FieldLines({ field }: { field: Field }) {
  const p = { stroke: LINE, strokeWidth: 2, fill: "none" } as const;
  switch (field) {
    case "pitch":
      return (
        <g {...p}>
          <rect x="16" y="16" width="368" height="168" />
          <path d="M200 16v168" />
          <circle cx="200" cy="100" r="38" />
          <rect x="16" y="56" width="44" height="88" />
          <rect x="340" y="56" width="44" height="88" />
        </g>
      );
    case "court":
      return (
        <g {...p}>
          <rect x="24" y="20" width="352" height="160" />
          <path d="M200 20v160M24 60h352M24 140h352M110 60v80M290 60v80" />
        </g>
      );
    case "track":
      return (
        <g {...p}>
          {[0, 14, 28, 42, 56].map((o) => (
            <rect key={o} x={20 + o} y={20 + o} width={360 - 2 * o} height={160 - 2 * o} rx={80 - o} />
          ))}
        </g>
      );
    case "water":
      return (
        <g {...p}>
          {[40, 80, 120, 160].map((y) => (
            <path key={y} d={`M0 ${y}h400`} strokeDasharray="10 8" />
          ))}
        </g>
      );
    case "mat":
      return (
        <g {...p}>
          <rect x="60" y="10" width="280" height="180" />
          <circle cx="200" cy="100" r="72" />
          <circle cx="200" cy="100" r="20" />
        </g>
      );
    case "range":
      return (
        <g {...p}>
          {[60, 120, 180, 240, 300, 360].map((x) => (
            <path key={x} d={`M${x} 10v180`} />
          ))}
          <path d="M0 170h400" />
        </g>
      );
    case "road":
      return (
        <g {...p}>
          <path d="M0 150c80-40 160-40 240-10s110 10 160-20M0 178c80-40 160-40 240-10s110 10 160-20" />
          <path d="M0 164c80-40 160-40 240-10s110 10 160-20" strokeDasharray="12 10" />
        </g>
      );
    default:
      return (
        <g {...p}>
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${i * 60 - 40} 200L${i * 60 + 60} 0`} />
          ))}
        </g>
      );
  }
}

/** Standalone sport icon (square). */
export function SportGlyph({ sport, size = 40, title, className = "" }: { sport?: string | null; size?: number; title?: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        {G[sportGlyphKey(sport)]}
      </g>
    </svg>
  );
}

/** Wide banner: field markings + speed lines + large sport drawing. Decorative. */
export function SportArt({
  sport,
  className = "",
  align = "right",
  label,
}: {
  sport?: string | null;
  className?: string;
  align?: "right" | "center";
  label?: string;
}) {
  const field = (sport && SPORT_FIELD[sport]) || "plain";
  const gx = align === "center" ? 130 : 236;
  return (
    <svg
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      className={`block h-full w-full ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <rect width="400" height="200" fill={SURFACE} />
      <FieldLines field={field} />
      <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.18">
        <path d={`M${gx - 110} 70h70M${gx - 140} 100h96M${gx - 100} 130h60`} />
      </g>
      <g transform={`translate(${gx} 28) scale(1.2)`}>
        <circle cx="60" cy="60" r="62" fill="#FFFFFF" stroke="#EBEBEB" strokeWidth="1.5" />
        <g fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          {G[sportGlyphKey(sport)]}
        </g>
      </g>
    </svg>
  );
}

/** Hero collage of several sports. */
export function SportCollage({ sports, className = "" }: { sports: string[]; className?: string }) {
  const spots = [
    { x: 150, y: 20, s: 1.25 },
    { x: 20, y: 110, s: 1 },
    { x: 290, y: 150, s: 0.95 },
    { x: 40, y: 270, s: 0.85 },
    { x: 200, y: 300, s: 1.1 },
    { x: 330, y: 20, s: 0.75 },
  ];
  return (
    <svg viewBox="0 0 460 460" className={className} aria-hidden="true">
      <g stroke="#E2E2E2" strokeWidth="2" fill="none">
        <circle cx="230" cy="230" r="200" />
        <circle cx="230" cy="230" r="140" strokeDasharray="6 8" />
        <path d="M30 230h400M230 30v400" />
      </g>
      {sports.slice(0, spots.length).map((sp, i) => {
        const p = spots[i];
        return (
          <g key={sp} transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
            <circle cx="60" cy="60" r="58" fill="#FFFFFF" stroke="#EBEBEB" strokeWidth="2" />
            <g transform="translate(12 12) scale(0.8)" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              {G[sportGlyphKey(sp)]}
            </g>
          </g>
        );
      })}
    </svg>
  );
}
