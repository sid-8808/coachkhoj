// Shared labels and types for organisation pages and the jobs board.
export const ORG_TYPES: [string, string][] = [
  ["academy", "Sports academy"],
  ["school", "School or college"],
  ["club", "Club or gymkhana"],
  ["society", "Housing society"],
  ["corporate", "Company"],
  ["federation", "Federation or association"],
  ["other", "Other organisation"],
];
export const orgTypeLabel = (t: string) => ORG_TYPES.find(([k]) => k === t)?.[1] ?? "Organisation";

export const EMPLOYMENT: [string, string][] = [
  ["full_time", "Full-time"],
  ["part_time", "Part-time"],
  ["contract", "Contract / season"],
  ["one_off", "One-off (camp, event)"],
];
export const employmentLabel = (t: string) => EMPLOYMENT.find(([k]) => k === t)?.[1] ?? t;

export const PAY_UNITS: [string, string][] = [
  ["month", "per month"],
  ["session", "per session"],
  ["hour", "per hour"],
  ["event", "per event"],
];

export function payLabel(min: number | null, max: number | null, unit: string) {
  if (min == null && max == null) return "Pay discussed with applicants";
  const f = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
  const per = PAY_UNITS.find(([k]) => k === unit)?.[1] ?? "";
  if (min != null && max != null && max !== min) return `${f(min)}–${f(max)} ${per}`;
  return `${f((min ?? max) as number)} ${per}`;
}

export function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_]+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60) || "organisation"
  );
}

export type PublicOrg = {
  id: string;
  slug: string;
  name: string;
  org_type: string;
  about: string | null;
  area: string | null;
  website_url: string | null;
  logo_url: string | null;
  founded_year: number | null;
  verified_at: string | null;
  city: { slug: string; name: string; state: string | null } | null;
  sports: { slug: string; name: string }[];
  coaches: { slug: string; full_name: string; photo_url: string | null; role: string | null; sport: string | null; verified: boolean }[];
  jobs: { id: string; title: string; employment: string; pay_min: number | null; pay_max: number | null; pay_unit: string; created_at: string }[];
};

export type OpenJob = {
  id: string;
  title: string;
  employment: string;
  pay_min: number | null;
  pay_max: number | null;
  pay_unit: string;
  area: string | null;
  description: string;
  created_at: string;
  expires_at: string;
  sport: string | null;
  sport_slug: string | null;
  city: string | null;
  org_slug: string;
  org_name: string;
  org_logo: string | null;
  org_type: string;
};
