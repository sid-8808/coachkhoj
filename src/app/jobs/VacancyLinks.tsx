"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { getVacancyLinks, type LinkResult } from "./actions";

export function VacancyLinks({ id, school }: { id: string; school: boolean }) {
  const [res, setRes] = useState<LinkResult | null>(null);
  const [pending, start] = useTransition();
  const label = school ? "Apply on school website" : "Official website";

  if (res?.status === "ok")
    return (
      <div className="flex flex-wrap items-center gap-3">
        <a href={res.apply} target="_blank" rel="nofollow noopener" className="rounded-xl bg-gold px-4 py-2 font-semibold text-ink hover:bg-gold-deep">
          {label} ↗
        </a>
        {res.source && res.source !== res.apply && (
          <a href={res.source} target="_blank" rel="nofollow noopener" className="text-xs text-muted underline">
            Where we found it
          </a>
        )}
      </div>
    );

  const msg =
    res?.status === "login" ? (
      <>
        <Link href="/login?next=/jobs" className="font-semibold underline">Log in</Link> with your coach account to see the link.
      </>
    ) : res?.status === "no_profile" ? (
      <>
        Create your free coach profile first. <Link href="/dashboard/profile" className="font-semibold underline">Create profile</Link>
      </>
    ) : res?.status === "unpublished" ? (
      <>
        Publish your coach profile to see the link. <Link href="/dashboard/profile" className="font-semibold underline">Finish my profile</Link>
      </>
    ) : res?.status === "gone" ? (
      <>This vacancy has closed.</>
    ) : null;

  return (
    <div className="grid gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => setRes(await getVacancyLinks(id)))}
        className="w-fit rounded-xl bg-gold px-4 py-2 font-semibold text-ink hover:bg-gold-deep disabled:opacity-60"
      >
        {pending ? "Checking…" : `${label} (coaches only)`}
      </button>
      {msg ? <p className="text-xs text-muted">{msg}</p> : <p className="text-xs text-muted">Free for coaches with a CoachKhoj profile.</p>}
    </div>
  );
}
