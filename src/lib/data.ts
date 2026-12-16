import "server-only";
import { cache } from "react";
import { publicClient } from "@/lib/supabase/clients";

export type Sport = { id: number; slug: string; name: string; emoji: string | null; sort_order: number };
export type City = { id: number; slug: string; name: string; state: string | null; country: string };

export type CoachCard = {
  id: string;
  slug: string;
  full_name: string;
  headline: string | null;
  photo_url: string | null;
  verified: boolean;
  years_experience: number | null;
  fee_min: number | null;
  fee_max: number | null;
  fee_unit: string;
  currency: string;
  training_modes: string[];
  area: string | null;
  sport_slug: string;
  sport_name: string;
  city_slug: string | null;
  city_name: string | null;
  total_count?: number;
};

export type Achievement = { year?: string | number; title: string; source_url?: string };
export type Certification = { title: string; issuer?: string; year?: string | number };

export type Coach = {
  id: string;
  slug: string;
  full_name: string;
  headline: string | null;
  bio: string | null;
  sport_id: number;
  other_sport_ids: number[];
  city_id: number | null;
  area: string | null;
  languages: string[];
  years_experience: number | null;
  certifications: Certification[];
  achievements: Achievement[];
  fee_min: number | null;
  fee_max: number | null;
  fee_unit: string;
  currency: string;
  training_modes: string[];
  age_groups: string[];
  photo_url: string | null;
  website_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  linkedin_url: string | null;
  status: "draft" | "published" | "suspended";
  source: "self" | "invited" | "imported";
  user_id: string | null;
  legacy_id: number | null;
  verified: boolean;
  featured_opt_in: boolean;
  published_at: string | null;
  updated_at: string;
  sport: { slug: string; name: string } | null;
  city: { slug: string; name: string; state: string | null; country: string } | null;
};

export type Post = {
  slug: string;
  title: string;
  excerpt: string | null;
  body_md: string;
  cover_url: string | null;
  author_name: string;
  published_at: string | null;
  updated_at: string;
};

export type SportCityCount = { sport_slug: string; sport_name: string; city_slug: string; city_name: string; coaches: number };

const COACH_SELECT = "*, sport:sports(slug,name), city:cities(slug,name,state,country)";

export const getSports = cache(async (): Promise<Sport[]> => {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.from("sports").select("*").order("sort_order");
  return (data as Sport[]) ?? [];
});

export const getCities = cache(async (): Promise<City[]> => {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.from("cities").select("*").order("name");
  return (data as City[]) ?? [];
});

export async function searchCoaches(opts: {
  q?: string | null;
  sport?: string | null;
  city?: string | null;
  limit?: number;
  offset?: number;
}): Promise<{ coaches: CoachCard[]; total: number }> {
  const db = publicClient();
  if (!db) return { coaches: [], total: 0 };
  const { data, error } = await db.rpc("search_coaches", {
    q: opts.q || null,
    sport: opts.sport || null,
    city: opts.city || null,
    lim: opts.limit ?? 24,
    off: opts.offset ?? 0,
  });
  if (error || !data) return { coaches: [], total: 0 };
  const rows = data as CoachCard[];
  return { coaches: rows, total: Number(rows[0]?.total_count ?? 0) };
}

export const getCoach = cache(async (slug: string): Promise<Coach | null> => {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.from("coaches").select(COACH_SELECT).eq("slug", slug).eq("status", "published").maybeSingle();
  return (data as Coach) ?? null;
});

export async function getCoachById(id: string): Promise<Coach | null> {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.from("coaches").select(COACH_SELECT).eq("id", id).eq("status", "published").maybeSingle();
  return (data as Coach) ?? null;
}

export async function getCoachOfTheDay(date?: string): Promise<{ coach: Coach; story: string | null; date: string } | null> {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.rpc("coach_of_the_day", date ? { d: date } : {});
  const row = (data as { coach_id: string; story_md: string | null; feature_date: string }[] | null)?.[0];
  if (!row) return null;
  const coach = await getCoachById(row.coach_id);
  return coach ? { coach, story: row.story_md, date: row.feature_date } : null;
}

export async function getRecentFeatures(days = 7) {
  const out: { date: string; coach: Coach }[] = [];
  const seen = new Set<string>();
  const today = new Date();
  for (let i = 1; i <= days; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const f = await getCoachOfTheDay(iso);
    if (f && !seen.has(f.coach.id)) {
      seen.add(f.coach.id);
      out.push({ date: iso, coach: f.coach });
    }
  }
  return out;
}

export const getSportCityCounts = cache(async (): Promise<SportCityCount[]> => {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.from("sport_city_counts").select("*").order("coaches", { ascending: false });
  return (data as SportCityCount[]) ?? [];
});

export async function getLatestCoaches(limit = 8): Promise<CoachCard[]> {
  return (await searchCoaches({ limit })).coaches;
}

export async function getPosts(limit = 20): Promise<Post[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db
    .from("posts")
    .select("slug,title,excerpt,body_md,cover_url,author_name,published_at,updated_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data as Post[]) ?? [];
}

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db
    .from("posts")
    .select("slug,title,excerpt,body_md,cover_url,author_name,published_at,updated_at")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return (data as Post) ?? null;
});

export const getAllPublishedCoachSlugs = async (): Promise<{ slug: string; updated_at: string }[]> => {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.from("coaches").select("slug,updated_at").eq("status", "published").limit(50000);
  return (data as { slug: string; updated_at: string }[]) ?? [];
};

export async function getPublicContact(coachId: string): Promise<{ email: string | null; phone: string | null } | null> {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.rpc("coach_public_contact", { coach: coachId });
  const row = (data as { email: string | null; phone: string | null }[] | null)?.[0];
  return row && (row.email || row.phone) ? row : null;
}

export async function getSlugByLegacyId(id: number): Promise<string | null> {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.from("coaches").select("slug").eq("legacy_id", id).eq("status", "published").maybeSingle();
  return (data?.slug as string) ?? null;
}
