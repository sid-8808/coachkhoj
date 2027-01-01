import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { LEAGUES, type League } from "@/lib/matches";
import { deleteMatch, setMatchFeatured, setMatchStatus } from "./actions";
import { ConfirmButton, SaveButton } from "../ui";

export const metadata = { title: "Match analysis" };

type Row = { slug: string; league: League; played_on: string; home_team: string; away_team: string; home_score: number; away_score: number; featured: boolean; status: string };

export default async function MatchAnalysisAdmin({ searchParams }: PageProps<"/admin/match-analysis">) {
  const sp = await searchParams;
  const { sb } = await requireAdmin("content");
  const { data } = await sb
    .from("match_analyses")
    .select("slug,league,played_on,home_team,away_team,home_score,away_score,featured,status")
    .order("played_on", { ascending: false })
    .limit(200);
  const rows = (data as Row[] | null) ?? [];

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-4xl font-semibold">Match analysis</h1>
      <p className="mt-2 text-sm text-muted">
        Premier League and ISL breakdowns. New ones are written and published automatically after each matchday. Hide one by moving it to draft, or
        change which matches are featured.
      </p>
      {sp.saved && <p className="mt-4 rounded-xl bg-surface p-3 text-sm font-semibold">Saved.</p>}
      {sp.deleted && <p className="mt-4 rounded-xl bg-surface p-3 text-sm font-semibold">Deleted.</p>}

      <div className="mt-6 divide-y divide-line rounded-2xl border border-line">
        {rows.length === 0 && <p className="p-4 text-sm text-muted">No analyses yet.</p>}
        {rows.map((r) => (
          <div key={r.slug} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted">
                {LEAGUES[r.league]} · {r.played_on} · {r.status === "published" ? "Live" : "Draft"}
                {r.featured && " · Featured"}
              </p>
              <Link href={`/match-analysis/${r.slug}`} className="font-semibold underline decoration-gold underline-offset-4">
                {r.home_team} {r.home_score}-{r.away_score} {r.away_team}
              </Link>
            </div>
            <form action={setMatchFeatured}>
              <input type="hidden" name="slug" value={r.slug} />
              <input type="hidden" name="featured" value={r.featured ? "0" : "1"} />
              <SaveButton>{r.featured ? "Unfeature" : "Feature"}</SaveButton>
            </form>
            <form action={setMatchStatus}>
              <input type="hidden" name="slug" value={r.slug} />
              <input type="hidden" name="status" value={r.status === "published" ? "draft" : "published"} />
              <SaveButton>{r.status === "published" ? "Move to draft" : "Publish"}</SaveButton>
            </form>
            <form action={deleteMatch}>
              <input type="hidden" name="slug" value={r.slug} />
              <ConfirmButton message={`Delete ${r.home_team} v ${r.away_team} for good? This cannot be undone.`}>Delete</ConfirmButton>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
