import { NextResponse, type NextRequest } from "next/server";
import { getSlugByLegacyId } from "@/lib/data";

/** Old coachkhoj.com profile links (/profile/{name}/{id}) → new coach pages, permanently. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ name: string; id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  const slug = Number.isInteger(n) && n > 0 ? await getSlugByLegacyId(n) : null;
  return NextResponse.redirect(new URL(slug ? `/coach/${slug}` : "/coaches", request.url), 301);
}
