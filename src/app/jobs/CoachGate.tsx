"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { LoginModal } from "@/components/LoginModal";
import type { Denied } from "./actions";

/**
 * "Coaches only" content: a button that loads it for coaches with a published profile,
 * and opens a coach sign-in pop-up for everyone else. `next` brings them back here after signing in.
 */
export function CoachGate<T extends { status: "ok" }>({
  label,
  load,
  render,
  next,
  autoKey,
}: {
  label: string;
  load: () => Promise<T | Denied>;
  render: (data: T) => React.ReactNode;
  next: string;
  autoKey: string;
}) {
  const [res, setRes] = useState<T | Denied | null>(null);
  const [login, setLogin] = useState(false);
  const [pending, start] = useTransition();
  const params = useSearchParams();

  const open = () =>
    start(async () => {
      const r = await load();
      if (r.status === "login") setLogin(true);
      else setRes(r);
    });

  // Back from signing in: open straight away.
  const auto = useRef(false);
  useEffect(() => {
    if (auto.current || params.get("open") !== autoKey) return;
    auto.current = true;
    open();
    document.getElementById(`v-${autoKey}`)?.scrollIntoView({ block: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, autoKey]);

  if (res?.status === "ok") return <>{render(res as T)}</>;

  const msg =
    res?.status === "not_coach" ? (
      <>
        Job details are only for coaches. You&apos;re signed in with a parent or athlete account. To get a coach account, log out and sign up with a
        different email.{" "}
        <form action="/auth/signout" method="post" className="inline">
          <input type="hidden" name="next" value={next.replace(/\?.*$/, "")} />
          <button type="submit" className="font-semibold underline">
            Log out
          </button>
        </form>
      </>
    ) : res?.status === "no_profile" ? (
      <>
        Create your free coach profile to see the details. <Link href="/dashboard/profile" className="font-semibold underline">Create profile</Link>
      </>
    ) : res?.status === "unpublished" ? (
      <>
        Publish your coach profile to see the details. <Link href="/dashboard/profile" className="font-semibold underline">Finish my profile</Link>
      </>
    ) : res?.status === "gone" ? (
      <>This job has closed.</>
    ) : (
      <>Pay, details and how to apply are free for coaches on CoachKhoj.</>
    );

  return (
    <div className="grid gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={open}
        className="w-fit rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-ink hover:bg-gold-deep disabled:opacity-60"
      >
        {pending ? "Checking…" : label}
      </button>
      <div className="text-xs text-muted">{msg}</div>
      <LoginModal open={login} onClose={() => setLogin(false)} next={next} title="Coach log in" intro="Job details are for coaches. New coach? Sign up free: it takes two minutes." />
    </div>
  );
}
