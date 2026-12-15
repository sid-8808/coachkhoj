import { NextResponse, type NextRequest } from "next/server";
import { userClient } from "@/lib/supabase/clients";

export async function POST(request: NextRequest) {
  const sb = await userClient();
  await sb?.auth.signOut();
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
