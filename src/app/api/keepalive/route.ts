import { NextResponse } from "next/server";
import { publicClient } from "@/lib/supabase/clients";

export const dynamic = "force-dynamic";

/**
 * Called once a day by Vercel Cron (see vercel.json) so the free Supabase project never
 * counts as inactive and gets paused. Runs one tiny read; returns no data.
 */
export async function GET(req: Request) {
  // If CRON_SECRET is set in Vercel, only Vercel's scheduler may call this.
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const db = publicClient();
  if (!db) return NextResponse.json({ ok: false, reason: "not configured" }, { status: 500 });
  const { error } = await db.from("sports").select("id", { head: true, count: "exact" }).limit(1);
  return NextResponse.json({ ok: !error, at: new Date().toISOString() }, { status: error ? 502 : 200, headers: { "Cache-Control": "no-store" } });
}
