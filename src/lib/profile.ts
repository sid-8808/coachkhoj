/** Profile strength: the same checklist drives the public % ring and the coach's to-do list. */
export type ProfileFields = {
  photo_url: string | null;
  headline: string | null;
  bio: string | null;
  city_id: number | null;
  years_experience: number | null;
  certifications: unknown[];
  achievements: unknown[];
  fee_min: number | null;
  fee_max: number | null;
  languages: string[];
  training_modes: string[];
};

export const PROFILE_CHECKS: { key: string; label: string; tip: string; done: (c: ProfileFields) => boolean }[] = [
  { key: "photo", label: "Add a photo", tip: "Profiles with a photo get far more enquiries and show first in search.", done: (c) => Boolean(c.photo_url) },
  { key: "headline", label: "Write a one-line headline", tip: "The first thing parents read, e.g. “NIS-certified coach for U-14 to U-19”.", done: (c) => Boolean(c.headline) },
  { key: "bio", label: "Tell your story", tip: "A few lines on how you coach and who you train.", done: (c) => Boolean(c.bio && c.bio.length > 80) },
  { key: "city", label: "Choose your city", tip: "So you appear on your city's coach page.", done: (c) => Boolean(c.city_id) },
  { key: "years", label: "Add years of coaching", tip: "Experience is one of the first things parents compare.", done: (c) => c.years_experience != null },
  { key: "certs", label: "Add a certification", tip: "NIS, federation or course certificates build trust.", done: (c) => c.certifications.length > 0 },
  { key: "achievements", label: "Add an achievement", tip: "Trainees' results, teams you coached, titles.", done: (c) => c.achievements.length > 0 },
  { key: "fees", label: "Show your fee range", tip: "Even a rough range saves you calls from the wrong fit.", done: (c) => c.fee_min != null || c.fee_max != null },
  { key: "languages", label: "Add languages", tip: "Parents look for a coach who speaks their language.", done: (c) => c.languages.length > 0 },
  { key: "formats", label: "Pick your formats", tip: "Private, group, online or camps.", done: (c) => c.training_modes.length > 0 },
];

export function profileStrength(c: ProfileFields) {
  const done = PROFILE_CHECKS.filter((x) => x.done(c)).length;
  return Math.round((done / PROFILE_CHECKS.length) * 100);
}

/** Profiles worth sending to search engines. Same rule as published_coach_slugs() in the database. */
export function isIndexableProfile(c: { claimed?: boolean; photo_url: string | null; bio: string | null; achievements: unknown[] }) {
  return Boolean(c.claimed) || (Boolean(c.photo_url) && ((c.bio?.length ?? 0) >= 150 || c.achievements.length >= 3));
}
