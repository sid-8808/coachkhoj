"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

/** Client-side so every public page can stay statically cached. */
export function AuthLink() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const sb = browserClient();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => setSignedIn(Boolean(session)));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (signedIn) {
    return (
      <Link href="/dashboard" className="whitespace-nowrap rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-black">
        Dashboard
      </Link>
    );
  }
  return (
    <Link href="/login" className="whitespace-nowrap rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep">
      <span className="sm:hidden">Log in</span>
      <span className="hidden sm:inline">Coach login</span>
    </Link>
  );
}
