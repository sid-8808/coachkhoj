import "server-only";
import { namesMatching, withLocalName } from "@/lib/coach-names";
import type { BadgeTier } from "@/lib/badges";
import { cache } from "react";
import { publicClient } from "@/lib/supabase/clients";
import type { PostVisual } from "@/components/VisualSummary";

export type Sport = { id: number; slug: string; name: string; emoji: string | null; sort_order: number; category?: "olympic" | "esports" };
export type EsportsTitle = { slug: string; name: string; note: string | null; sort_order: number };

/** Esports is a separate category; everything else on CoachKhoj is an Olympic sport. */
export const isEsports = (s: { slug?: string; category?: string } | null | undefined) => s?.category === "esports" || s?.slug === "esports";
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
  learning_badge?: BadgeTier | null;
  total_count?: number;
  /** Name written in other scripts, keyed by site language. */
  name_local?: Record<string, string> | null;
};

export type Achievement = { year?: string | number; title: string; source_url?: string };
export type Certification = { title: string; issuer?: string; year?: string | number };

export type Coach = {
  name_local?: Record<string, string> | null;
  learning_badge: BadgeTier | null;
  learning_badge_at: string | null;
  learning_badge_code: string | null;
  learning_courses: number;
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
  claimed: boolean;
  imported: boolean;
  verified: boolean;
  featured_opt_in: boolean;
  published_at: string | null;
  updated_at: string;
  sport: { slug: string; name: string; category?: "olympic" | "esports" } | null;
  city: { slug: string; name: string; state: string | null; country: string } | null;
  esports_titles?: string[];
  esports_ranks?: Record<string, string>;
  esports_specialties?: string[];
  hours_coached?: number | null;
  academies?: Academy[];
  playing_career?: string | null;
};

export type Academy = { name: string; city?: string | null; area?: string | null; role?: string | null; url?: string | null; source_url?: string | null };

export type Post = {
  slug: string;
  title: string;
  excerpt: string | null;
  body_md: string;
  cover_url: string | null;
  author_name: string;
  published_at: string | null;
  updated_at: string;
  kind: PostKind;
  cover_credit: string | null;
  cover_credit_url: string | null;
  subject_name: string | null;
  audience: PostAudience;
  trending: boolean;
  sport: { slug: string; name: string } | null;
  visual: PostVisual | null;
};

export type PostAudience = "all" | "coaches" | "parents";

/** TRENDING label shows for 30 days after publishing. */
export const isTrendingNow = (p: Pick<Post, "trending" | "published_at">, now: number) =>
  p.trending && !!p.published_at && now - Date.parse(p.published_at) < 30 * 864e5;

export type PostKind = "guide" | "story";

export type NationalCoach = {
  id: string;
  team: string;
  role: string;
  full_name: string;
  country: string;
  photo_url: string | null;
  photo_credit: string | null;
  photo_credit_url: string | null;
  source_url: string | null;
  as_of: string;
  sort_order: number;
  sport: { slug: string; name: string };
};

export type SportCityCount = { sport_slug: string; sport_name: string; city_slug: string; city_name: string; coaches: number };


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
  learning?: boolean;
}): Promise<{ coaches: CoachCard[]; total: number }> {
  const db = publicClient();
  if (!db) return { coaches: [], total: 0 };
  // A name typed in Hindi, Tamil etc.: search for the matching English names too.
  let q = opts.q?.trim() || null;
  if (q && /[\u0900-\u0DFF]/.test(q)) {
    const hits = namesMatching(q);
    if (hits.length) q = hits.map((n) => `"${n.replace(/"/g, "")}"`).join(" or ");
  }
  const { data, error } = await db.rpc("search_coaches", {
    q,
    sport: opts.sport || null,
    city: opts.city || null,
    lim: opts.limit ?? 24,
    off: opts.offset ?? 0,
    learning: Boolean(opts.learning),
  });
  if (error || !data) return { coaches: [], total: 0 };
  const rows = (data as CoachCard[]).map(withLocalName);
  return { coaches: rows, total: Number(rows[0]?.total_count ?? 0) };
}

export const getCoach = cache(async (slug: string): Promise<Coach | null> => {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.rpc("public_coach", { p_slug: slug });
  return data ? withLocalName(data as Coach) : null;
});

export async function getCoachById(id: string): Promise<Coach | null> {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.rpc("public_coach", { p_id: id });
  return data ? withLocalName(data as Coach) : null;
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
  const { data } = await db.rpc("sport_city_counts_list");
  return (data as SportCityCount[]) ?? [];
});

export async function getLatestCoaches(limit = 8): Promise<CoachCard[]> {
  return (await searchCoaches({ limit })).coaches;
}

const POST_COLS = "visual,slug,title,excerpt,body_md,cover_url,cover_credit,cover_credit_url,author_name,published_at,updated_at,kind,subject_name,audience,trending,sport:sports(slug,name)";

export async function getPosts(limit = 20, kind?: PostKind, filter?: { audience?: "coaches" | "parents"; trending?: boolean }): Promise<Post[]> {
  const db = publicClient();
  if (!db) return [];
  let q = db
    .from("posts")
    .select(POST_COLS)
    .eq("status", "published");
  if (kind) q = q.eq("kind", kind);
  // "For coaches" also shows guides written for everyone.
  if (filter?.audience) q = q.in("audience", [filter.audience, "all"]);
  if (filter?.trending) q = q.eq("trending", true);
  const { data } = await q
    .order("published_at", { ascending: false })
    .limit(limit);
  return (data as unknown as Post[]) ?? [];
}

export const getPost = cache(async (slug: string, kind?: PostKind): Promise<Post | null> => {
  const db = publicClient();
  if (!db) return null;
  let q = db
    .from("posts")
    .select(POST_COLS)
    .eq("slug", slug)
    .eq("status", "published");
  if (kind) q = q.eq("kind", kind);
  const { data } = await q.maybeSingle();
  return (data as unknown as Post) ?? null;
});

export async function getNationalCoaches(): Promise<NationalCoach[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db
    .from("national_coaches")
    .select("id,team,role,full_name,country,photo_url,photo_credit,photo_credit_url,source_url,as_of,sort_order,sport:sports!inner(slug,name)")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  return (data as unknown as NationalCoach[]) ?? [];
}

export const getAllPublishedCoachSlugs = async (): Promise<{ slug: string; updated_at: string; indexable?: boolean }[]> => {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.rpc("published_coach_slugs");
  return (data as { slug: string; updated_at: string; indexable?: boolean }[]) ?? [];
};

/** Whether a coach shares a phone or email publicly. Never the values themselves. */
export async function getContactAvailability(coachId: string): Promise<{ email: boolean; phone: boolean } | null> {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.rpc("coach_contact_available", { coach: coachId });
  const row = (data as { has_email: boolean | null; has_phone: boolean | null }[] | null)?.[0];
  return row && (row.has_email || row.has_phone) ? { email: Boolean(row.has_email), phone: Boolean(row.has_phone) } : null;
}

export async function getSlugByLegacyId(id: number): Promise<string | null> {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.rpc("public_coach", { p_legacy: id });
  return ((data as Coach | null)?.slug as string) ?? null;
}

export type LearningTopic = "general" | "safety" | "sport";

export type LearningResource = {
  id: string;
  title: string;
  provider: string;
  topic: LearningTopic;
  languages: string[];
  duration: string | null;
  description: string;
  certificate: string;
  audience_note: string | null;
  url: string;
  last_checked: string;
  sort_order: number;
  sport: { slug: string; name: string } | null;
};

export async function getLearningResources(): Promise<LearningResource[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db
    .from("learning_resources")
    .select("id,title,provider,topic,languages,duration,description,certificate,audience_note,url,last_checked,sort_order,sport:sports(slug,name)")
    .eq("active", true)
    .order("sort_order", { ascending: true });
  return (data as unknown as LearningResource[]) ?? [];
}

export type BadgeVerification = {
  full_name: string;
  slug: string;
  sport_name: string;
  learning_badge: BadgeTier | null;
  learning_badge_at: string | null;
  learning_courses: number;
  published: boolean;
  courses: { title: string; provider: string; completed_on: string }[];
};

export async function verifyBadge(code: string): Promise<BadgeVerification | null> {
  if (!/^[0-9a-f-]{36}$/i.test(code)) return null;
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.rpc("verify_learning_badge", { p_code: code });
  return ((data as BadgeVerification[] | null) ?? [])[0] ?? null;
}

export type CoachCourse = { title: string; provider: string; topic: string; sport_name: string | null; url: string; completed_on: string };

/** Approved Learn-page courses for a published coach (public). */
export async function getCoachLearning(coachId: string): Promise<CoachCourse[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.rpc("coach_learning", { p_coach: coachId });
  return (data as CoachCourse[] | null) ?? [];
}

export type Review = { id: string; display_name: string; rating: number; body: string; created_at: string };

/** Approved reviews for one coach (moderated; only enquirers can write them). */
export async function getApprovedReviews(coachId: string): Promise<Review[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db
    .from("reviews")
    .select("id,display_name,rating,body,created_at")
    .eq("coach_id", coachId)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(50);
  return (data as Review[]) ?? [];
}

export const getEsportsTitles = cache(async (): Promise<EsportsTitle[]> => {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.from("esports_titles").select("slug,name,note,sort_order").order("sort_order");
  return (data as EsportsTitle[]) ?? [];
});

export async function getEsportsCoaches(): Promise<import("@/lib/esports").EsportsCoach[]> {
  const db = publicClient();
  if (!db) return [];
  const { data, error } = await db.rpc("esports_coaches");
  if (error || !Array.isArray(data)) return [];
  return data as import("@/lib/esports").EsportsCoach[];
}

/** Counts shown on an unclaimed profile to encourage the coach to claim it. */
export async function getClaimStats(coachId: string): Promise<{ views: number; waiting: number }> {
  const db = publicClient();
  if (!db) return { views: 0, waiting: 0 };
  const { data } = await db.rpc("claim_prompt_stats", { p_coach: coachId });
  const row = (data as { views_30d: number; waiting_enquiries: number }[] | null)?.[0];
  return { views: row?.views_30d ?? 0, waiting: row?.waiting_enquiries ?? 0 };
}

export type OrgLink = { slug: string; name: string; logo_url: string | null; role: string | null };
export async function getCoachOrgs(coachId: string): Promise<OrgLink[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.rpc("coach_orgs", { p_coach: coachId });
  return (data as OrgLink[] | null) ?? [];
}

export async function getPublicOrg(slug: string): Promise<import("@/lib/orgs").PublicOrg | null> {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.rpc("public_org", { p_slug: slug });
  return (data as import("@/lib/orgs").PublicOrg | null) ?? null;
}

export async function getVerifiedOrgs() {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.rpc("verified_orgs");
  return (data as { id: string; slug: string; name: string; org_type: string; logo_url: string | null; city: string | null; coaches: number; open_jobs: number; updated_at: string }[] | null) ?? [];
}

export async function getOpenJobs(): Promise<import("@/lib/orgs").OpenJob[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.rpc("open_jobs");
  return (data as import("@/lib/orgs").OpenJob[] | null) ?? [];
}

export async function getPublicJob(id: string) {
  const db = publicClient();
  if (!db || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data } = await db.rpc("public_job", { p_id: id });
  return (data as (Omit<import("@/lib/orgs").OpenJob, "org_slug" | "org_name" | "org_logo" | "org_type"> & { org: { slug: string; name: string; logo_url: string | null; org_type: string } }) | null) ?? null;
}

export type GovVacancy = {
  id: string;
  kind: "government" | "school";
  rolling: boolean;
  title: string;
  body: string;
  location: string | null;
  opens_on: string | null;
  closes_on: string;
};
/** Government coaching vacancies still open (closed ones are hidden by the database). */
export async function getGovVacancies(): Promise<GovVacancy[]> {
  const db = publicClient();
  if (!db) return [];
  // Details and links are for coaches only: vacancy_details().
  const { data } = await db
    .from("gov_vacancies")
    .select("id,kind,rolling,title,body,location,opens_on,closes_on")
    .order("closes_on", { ascending: true });
  return (data as GovVacancy[] | null) ?? [];
}

export type InstagramPost = { id: string; caption: string; type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM" | string; image: string | null; url: string; at: string };

/** Latest @coachkhoj Instagram posts (fetched hourly inside the database). */
export async function getInstagramPosts(): Promise<InstagramPost[]> {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.rpc("instagram_posts");
  return ((data as InstagramPost[] | null) ?? []).filter((p) => p.image && p.url?.startsWith("https://www.instagram.com/")).slice(0, 5);
}
