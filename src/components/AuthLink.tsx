"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

/** Client-side so every public page can stay statically cached. */
export function AuthLink() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const sb = browserClient();
    if (!sb) return;
    const check = (hasSession: boolean) => {
      setSignedIn(hasSession);
      if (hasSession) sb.rpc("is_admin").then(({ data }) => setIsAdmin(Boolean(data)));
      else setIsAdmin(false);
    };
    sb.auth.getSession().then(({ data }) => check(Boolean(data.session)));
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => check(Boolean(session)));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (signedIn) {
    return (
      <div className="flex items-center gap-2">
        {isAdmin && (
          <Link href="/admin" className="hidden whitespace-nowrap rounded-xl border border-line px-3 py-2.5 text-sm font-semibold hover:border-ink sm:inline-block">
            Admin
          </Link>
        )}
        <Link href="/dashboard" className="whitespace-nowrap rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-black">
          Dashboard
        </Link>
        <form action="/auth/signout" method="post">
          <button type="submit" className="whitespace-nowrap rounded-xl border border-line px-3 py-2.5 text-sm font-semibold hover:border-ink">
            Log out
          </button>
        </form>
      </div>
    );
  }
  return (
    <Link href="/login" className="whitespace-nowrap rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">
      <span className="sm:hidden">Log in</span>
      <span className="hidden sm:inline">Coach login</span>
    </Link>
  );
}
