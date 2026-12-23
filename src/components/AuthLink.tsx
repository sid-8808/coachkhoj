"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { useT } from "@/lib/i18n/client";

/** Client-side so every public page can stay statically cached. */
export function AuthLink() {
  const t = useT();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [home, setHome] = useState<[string, string]>(["/welcome", "My account"]);

  useEffect(() => {
    const sb = browserClient();
    if (!sb) return;
    const check = (hasSession: boolean) => {
      setSignedIn(hasSession);
      if (!hasSession) return setIsAdmin(false);
      Promise.all([sb.rpc("my_role"), sb.rpc("my_modules")]).then(([r, m]) => {
        const role = r.data as string | null;
        const mods = (m.data as string[] | null) ?? [];
        setIsAdmin(mods.some((x) => !["coach_dashboard", "visitor_saved", "visitor_enquiries", "visitor_reviews"].includes(x)));
        setHome(role === "coach" ? ["/dashboard", "Dashboard"] : role === "visitor" ? ["/me", "My account"] : role ? ["/admin", "Admin"] : ["/welcome", "Finish sign-up"]);
      });
    };
    sb.auth.getSession().then(({ data }) => check(Boolean(data.session)));
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => check(Boolean(session)));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (signedIn) {
    return (
      <div className="flex items-center gap-2">
        {isAdmin && home[0] !== "/admin" && (
          <Link href="/admin" className="hidden whitespace-nowrap rounded-xl border border-line px-3 py-2.5 text-sm font-semibold hover:border-ink sm:inline-block">
            {t("Admin")}
          </Link>
        )}
        <Link href={home[0]} className="whitespace-nowrap rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-black">
          {t(home[1])}
        </Link>
        <form action="/auth/signout" method="post">
          <button type="submit" className="whitespace-nowrap rounded-xl border border-line px-3 py-2.5 text-sm font-semibold hover:border-ink">
            {t("Log out")}
          </button>
        </form>
      </div>
    );
  }
  return (
    <Link href="/login" className="whitespace-nowrap rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">
      {t("Log in")}
    </Link>
  );
}
