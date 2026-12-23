import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY as key, SUPABASE_URL as url } from "@/lib/supabase/config";
import { isBlockedAgent } from "@/lib/bots";
import { LOCALE_COOKIE, toLocale } from "@/lib/i18n/config";

const AUTH_PATHS = /^\/(dashboard|admin|claim|auth)(\/|$)/;
// Routes that are not translated and live outside /[lang].
const UNLOCALISED = /^\/(admin|api|auth|sitemap\.xml|robots\.txt|manifest\.webmanifest|llms\.txt|icon|apple-icon)(\/|$|\.)/;
const LOCALE_PREFIX = /^\/(en|hi|mr|ta|te|kn|bn)(?=\/|$)/;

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

  // Language: a /hi-style prefix wins (and is remembered); otherwise the saved choice, else English.
  // Unprefixed URLs are rewritten internally to /[lang]/..., so links and shared URLs stay clean.
  const prefix = path.match(LOCALE_PREFIX)?.[1];
  const lang = prefix ?? toLocale(request.cookies.get(LOCALE_COOKIE)?.value);
  const barePath = prefix ? path.slice(prefix.length + 1) || "/" : path;
  const localise = !UNLOCALISED.test(barePath);
  const target = request.nextUrl.clone();
  if (localise && !prefix) target.pathname = `/${lang}${path === "/" ? "" : path}`;
  const pass = (init?: Parameters<typeof NextResponse.next>[0]) => {
    const r = localise && !prefix ? NextResponse.rewrite(target, init) : NextResponse.next(init);
    if (prefix && request.cookies.get(LOCALE_COOKIE)?.value !== prefix) r.cookies.set(LOCALE_COOKIE, prefix, { path: "/", maxAge: 31536000, sameSite: "lax" });
    return r;
  };

  if (!AUTH_PATHS.test(barePath)) return tag(pass());

  let response = pass({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = pass({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  if (!data.user && barePath.startsWith("/dashboard")) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = `?next=${encodeURIComponent(barePath)}`;
    return tag(NextResponse.redirect(login));
  }
  return tag(response);
}

export const config = {
  // Every page except static files and images.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|logo.png|.*\\.(?:png|jpg|jpeg|webp|svg|ico|txt|xml)$).*)"],
};
