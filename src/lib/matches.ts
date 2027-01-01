import { cache } from "react";
import { publicClient } from "@/lib/supabase/clients";

export type League = "epl" | "isl";
export const LEAGUES: Record<League, string> = { epl: "Premier League", isl: "Indian Super League" };

export type Side = "home" | "away";
export type Point = [number, number]; // x 0-100 along the pitch (home attacks right), y 0-100 top to bottom
export type Diagram = {
  caption: string;
  players?: { x: number; y: number; side: Side; label?: string }[];
  arrows?: { from: Point; to: Point; kind: "pass" | "run" | "press" }[];
  zones?: { x: number; y: number; w: number; h: number; label?: string }[];
};
export type Section = { title: string; body_md: string; diagram?: Diagram };
export type Drill = { name: string; age?: string; setup: string; how: string; coaching_points: string[] };

export type MatchAnalysis = {
  slug: string;
  league: League;
  season: string;
  matchday: string | null;
  played_on: string;
  venue: string | null;
  home_team: string;
  away_team: string;
  home_score: number;
  away_score: number;
  home_coach: string | null;
  away_coach: string | null;
  featured: boolean;
  headline: string;
  summary: string;
  stats: { label: string; home: string | number; away: string | number }[];
  timeline: { minute: string; side: Side; type: "goal" | "pen" | "red" | "sub" | "note"; text: string }[];
  sections: Section[];
  takeaways: string[];
  drill: Drill | null;
  sources: { name: string; url: string }[];
  published_at: string | null;
  updated_at: string;
};

const LIST_COLS = "slug,league,season,matchday,played_on,venue,home_team,away_team,home_score,away_score,featured,headline,summary,updated_at";

export async function getMatchAnalyses(league?: League, limit = 60) {
  const db = publicClient();
  if (!db) return [];
  let q = db.from("match_analyses").select(LIST_COLS).eq("status", "published");
  if (league) q = q.eq("league", league);
  const { data } = await q.order("played_on", { ascending: false }).order("featured", { ascending: false }).limit(limit);
  return (data as unknown as Pick<MatchAnalysis, "slug" | "league" | "season" | "matchday" | "played_on" | "venue" | "home_team" | "away_team" | "home_score" | "away_score" | "featured" | "headline" | "summary" | "updated_at">[]) ?? [];
}

export const getMatchAnalysis = cache(async (slug: string): Promise<MatchAnalysis | null> => {
  const db = publicClient();
  if (!db) return null;
  const { data } = await db.from("match_analyses").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
  return (data as unknown as MatchAnalysis) ?? null;
});

export const scoreline = (m: Pick<MatchAnalysis, "home_team" | "away_team" | "home_score" | "away_score">) =>
  `${m.home_team} ${m.home_score}-${m.away_score} ${m.away_team}`;
