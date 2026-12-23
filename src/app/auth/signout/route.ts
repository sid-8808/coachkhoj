import { NextResponse, type NextRequest } from "next/server";
import { userClient } from "@/lib/supabase/clients";

export async function POST(request: NextRequest) {
  const sb = await userClient();
  await sb?.auth.signOut();
  // Optional same-site return path (e.g. back to a job after switching to a coach account).
  const next = (await request.formData().catch(() => null))?.get("next");
  const safe = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  return NextResponse.redirect(new URL(safe, request.url), { status: 303 });
}
