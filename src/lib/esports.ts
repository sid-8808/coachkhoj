// Shared esports labels. The database trigger keeps the same specialty list.
export const ESPORTS_SPECIALTIES: [string, string][] = [
  ["vod-review", "VOD review"],
  ["aim", "Aim & mechanics"],
  ["game-sense", "Game sense & strategy"],
  ["igl", "IGL & shotcalling"],
  ["team", "Team coaching"],
  ["mental", "Mental game"],
  ["beginners", "Beginners"],
  ["pro-pathway", "Pro pathway & trials"],
];

export const specialtyLabel = (s: string) => ESPORTS_SPECIALTIES.find(([k]) => k === s)?.[1] ?? s;

export type EsportsCoach = {
  id: string;
  slug: string;
  full_name: string;
  headline: string | null;
  bio: string | null;
  photo_url: string | null;
  languages: string[];
  years_experience: number | null;
  fee_min: number | null;
  fee_max: number | null;
  fee_unit: string;
  verified: boolean;
  claimed: boolean;
  esports_titles: string[];
  esports_ranks: Record<string, string>;
  esports_specialties: string[];
  hours_coached: number | null;
  training_modes: string[];
  published_at: string | null;
  city: string | null;
  rating: number | null;
  reviews: number;
};
