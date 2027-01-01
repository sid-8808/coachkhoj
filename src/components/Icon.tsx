// CoachKhoj's own simple line icons (24x24, stroke-based). Used in visual summaries.
const P: Record<string, React.ReactNode> = {
  whistle: (<><circle cx="9" cy="14" r="5" /><path d="M13 11l8-4v4l-6 3" /><path d="M9 9V5" /></>),
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  brain: (<><path d="M9 4a3 3 0 0 0-3 3v0a3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z" /></>),
  shield: (<><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></>),
  clock: (<><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>),
  water: <path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z" />,
  target: (<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="1" /></>),
  team: (<><circle cx="8" cy="9" r="3" /><circle cx="16" cy="9" r="3" /><path d="M3 19c0-3 2-5 5-5s5 2 5 5" /><path d="M11 19c0-3 2-5 5-5s5 2 5 5" /></>),
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  chat: (<><path d="M4 5h16v10H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>),
  trophy: (<><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" /><path d="M12 13v4M8 20h8" /></>),
  book: (<><path d="M4 5c3-1 5-1 8 1v13c-3-2-5-2-8-1z" /><path d="M20 5c-3-1-5-1-8 1v13c3-2 5-2 8-1z" /></>),
  alert: (<><path d="M12 4l9 16H3z" /><path d="M12 10v4M12 17v.5" /></>),
  check: (<><circle cx="12" cy="12" r="8" /><path d="M8 12l3 3 5-6" /></>),
  ball: (<><circle cx="12" cy="12" r="8" /><path d="M12 8l3 2-1 4h-4l-1-4z" /><path d="M12 4v4M4.6 9.5L9 10M19.4 9.5L15 10M7 18.5l3-4.5M17 18.5l-3-4.5" /></>),
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" /></>),
  moon: <path d="M19 14A7 7 0 0 1 10 5a7 7 0 1 0 9 9z" />,
  food: (<><path d="M4 12h16a8 8 0 0 1-16 0z" /><path d="M9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4" /></>),
  growth: (<><path d="M4 20h16" /><path d="M6 16l4-4 3 3 6-7" /><path d="M15 8h4v4" /></>),
  phone: (<><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>),
  parent: (<><circle cx="9" cy="7" r="3" /><circle cx="17" cy="11" r="2" /><path d="M4 20c0-4 2-7 5-7s5 3 5 7" /><path d="M14 20c0-3 1-5 3-5s3 2 3 5" /></>),
  medal: (<><circle cx="12" cy="15" r="5" /><path d="M9 3l3 7 3-7" /><path d="M12 13v4" /></>),
  run: (<><circle cx="14" cy="4.5" r="2" /><path d="M7 21l3-6 3 2v4" /><path d="M6 11l3-3h4l3 4 3 1" /><path d="M10 15l2-5" /></>),
  plan: (<><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></>),
  money: (<><circle cx="12" cy="12" r="8" /><path d="M9 9h6M9 12h6M11 9c3 0 3 6 0 6l3 3" /></>),
};

export type IconName = keyof typeof P;
export const ICON_NAMES = Object.keys(P);

export function Icon({ name, className = "h-6 w-6" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {P[name] ?? P.check}
    </svg>
  );
}
