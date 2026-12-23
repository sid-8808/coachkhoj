"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { LoginModal } from "@/components/LoginModal";
import { getVacancyLinks, type LinkResult } from "./actions";

export function VacancyLinks({ id, school }: { id: string; school: boolean }) {
  const [res, setRes] = useState<LinkResult | null>(null);
  const [login, setLogin] = useState(false);
  const [pending, start] = useTransition();
  const params = useSearchParams();
  const label = school ? "Apply on school website" : "Official website";

  const reveal = () =>
    start(async () => {
      const r = await getVacancyLinks(id);
      if (r.status === "login") setLogin(true);
      else setRes(r);
    });

  // Back from signing in: open this vacancy's links straight away.
  const auto = useRef(false);
  useEffect(() => {
    if (auto.current || params.get("open") !== id) return;
    auto.current = true;
    reveal();
    document.getElementById(`v-${id}`)?.scrollIntoView({ block: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, id]);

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
    res?.status === "no_profile" ? (
      <>
        Create your free coach profile first. <Link href="/dashboard/profile" className="font-semibold underline">Create profile</Link>
      </>
    ) : res?.status === "unpublished" ? (
      <>
        Publish your coach profile to see the link. <Link href="/dashboard/profile" className="font-semibold underline">Finish my profile</Link>
      </>
    ) : res?.status === "gone" ? (
      <>This vacancy has closed.</>
    ) : (
      <>Free for coaches with a CoachKhoj profile.</>
    );

  return (
    <div className="grid gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={reveal}
        className="w-fit rounded-xl bg-gold px-4 py-2 font-semibold text-ink hover:bg-gold-deep disabled:opacity-60"
      >
        {pending ? "Checking…" : `${label} (coaches only)`}
      </button>
      <p className="text-xs text-muted">{msg}</p>
      <LoginModal
        open={login}
        onClose={() => setLogin(false)}
        next={`/jobs?open=${id}`}
        title="Log in to see this vacancy"
        intro="Free for coaches. New here? Your account and coach profile take two minutes."
      />
    </div>
  );
}
