export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.coachkhoj.com").replace(/\/$/, "");

/** Esports category switch. Off = page, links, search option and sign-up option are hidden; data is kept. */
export const ESPORTS_ENABLED = false;

export const SITE = {
  name: "CoachKhoj",
  tagline: "Find a sports coach near you, free",
  description:
    "CoachKhoj is a free listing portal for independent sports coaches, not a coaching academy. Search by sport and city, compare coaches and contact them directly. No bookings, no commission.",
  owner: "Kridati Sports Foundation",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@coachkhoj.com",
  /** Minimum published coaches before a sport x city page is indexed by search engines. */
  minCoachesToIndex: 3,
};

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function seoSlug(sport: string, city?: string | null) {
  return city ? `${sport}-coaches-in-${city}` : `${sport}-coaches`;
}

export function formatFee(min: number | null, max: number | null, unit: string, currency = "INR") {
  if (min == null && max == null) return null;
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  const per = unit === "session" ? "/session" : unit === "hour" ? "/hour" : "/month";
  if (min != null && max != null && max !== min) return `${fmt(min)}–${fmt(max)}${per}`;
  return `${fmt((min ?? max) as number)}${per}`;
}
