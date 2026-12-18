import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY as key, SUPABASE_URL as url } from "@/lib/supabase/config";
import { isBlockedAgent } from "@/lib/bots";

const AUTH_PATHS = /^\/(dashboard|admin|claim|auth)(\/|$)/;

/** Blocks AI crawlers and scrapers on every page; keeps the Supabase session fresh on signed-in routes. */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path !== "/robots.txt" && isBlockedAgent(request.headers.get("user-agent"))) {
    return new NextResponse("Automated access to CoachKhoj is not allowed.", { status: 403, headers: { "X-Robots-Tag": "noindex" } });
  }
  // Until www.coachkhoj.com points here, keep preview/beta hosts out of search so they never compete with the real domain.
  const host = (request.headers.get("host") ?? "").toLowerCase();
  const isLiveHost = host === "www.coachkhoj.com" || host === "coachkhoj.com";
  const tag = <T extends NextResponse>(r: T) => {
    if (!isLiveHost) r.headers.set("X-Robots-Tag", "noindex, nofollow");
    return r;
  };
  if (!AUTH_PATHS.test(path)) return tag(NextResponse.next());

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  if (!data.user && request.nextUrl.pathname.startsWith("/dashboard")) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = `?next=${encodeURIComponent(request.nextUrl.pathname)}`;
    return tag(NextResponse.redirect(login));
  }
  return tag(response);
}

export const config = {
  // Every page except static files and images.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|logo.png|.*\\.(?:png|jpg|jpeg|webp|svg|ico|txt|xml)$).*)"],
};
