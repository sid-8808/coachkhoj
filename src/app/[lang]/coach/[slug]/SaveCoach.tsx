"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

/** Heart button: visitors save a coach to their account. Signed-out people are sent to sign in as a parent. */
export function SaveCoach({ coachId, slug }: { coachId: string; slug: string }) {
  const [state, setState] = useState<"loading" | "out" | "no" | "saved" | "unsaved">("loading");

  useEffect(() => {
    const sb = browserClient();
    if (!sb) return;
    let live = true;
    (async () => {
      const { data } = await sb.auth.getSession();
      if (!data.session) return live && setState("out");
      const { data: mods } = await sb.rpc("my_modules");
      if (!((mods as string[] | null) ?? []).includes("visitor_saved")) return live && setState("no");
      const { data: row } = await sb.from("saved_coaches").select("coach_id").eq("coach_id", coachId).maybeSingle();
      if (live) setState(row ? "saved" : "unsaved");
    })();
    return () => {
      live = false;
    };
  }, [coachId]);

  if (state === "loading" || state === "no") return null;
  const cls = "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold";
  if (state === "out") {
    return (
      <Link href={`/login?as=visitor&next=${encodeURIComponent(`/coach/${slug}`)}`} className={`${cls} border-line hover:border-ink`}>
        <Heart filled={false} /> Save
      </Link>
    );
  }
  const saved = state === "saved";
  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={async () => {
        const sb = browserClient();
        if (!sb) return;
        setState(saved ? "unsaved" : "saved");
        const { data } = await sb.auth.getUser();
        const uid = data.user?.id;
        if (!uid) return;
        const { error } = saved
          ? await sb.from("saved_coaches").delete().eq("coach_id", coachId).eq("user_id", uid)
          : await sb.from("saved_coaches").insert({ coach_id: coachId, user_id: uid });
        if (error) setState(saved ? "saved" : "unsaved");
      }}
      className={`${cls} ${saved ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
    >
      <Heart filled={saved} /> {saved ? "Saved" : "Save"}
    </button>
  );
}

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
      <path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.6 5c2 0 3.4 1.1 4.4 2.5C12 6.1 13.4 5 15.4 5 19 5 21.1 8.6 19.6 11.9 17.5 16.4 12 21 12 21z" />
    </svg>
  );
}
