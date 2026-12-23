"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { revealContact, type RevealResult } from "./contact";

export function ContactReveal({ coachId, slug, hasPhone, hasEmail }: { coachId: string; slug: string; hasPhone: boolean; hasEmail: boolean }) {
  const [result, setResult] = useState<RevealResult | null>(null);
  const [pending, start] = useTransition();
  const what = hasPhone && hasEmail ? "phone and email" : hasPhone ? "phone number" : "email";

  if (result?.status === "ok") {
    return (
      <div className="space-y-1">
        {result.phone && (
          <p>
            Phone: <a className="font-semibold underline" href={`tel:${result.phone}`}>{result.phone}</a>
          </p>
        )}
        {result.email && (
          <p>
            Email: <a className="font-semibold underline" href={`mailto:${result.email}`}>{result.email}</a>
          </p>
        )}
      </div>
    );
  }
  if (result?.status === "login") {
    return (
      <div className="mt-1 space-y-2">
        <Link
          href={`/login?next=${encodeURIComponent(`/coach/${slug}#contact`)}`}
          className="block w-full rounded-xl bg-gold px-4 py-2 text-center text-sm font-semibold text-ink hover:bg-gold-deep"
        >
          Log in free to see {what}
        </Link>
        <p className="text-xs text-muted">We ask parents and players to sign in so coach numbers can&apos;t be copied by bots.</p>
      </div>
    );
  }
  if (result?.status === "limited") {
    return <p className="mt-1 text-sm text-muted">You&apos;ve viewed many contacts today. Send an enquiry below, or try again tomorrow.</p>;
  }
  if (result?.status === "none") {
    return <p className="mt-1 text-sm text-muted">This coach isn&apos;t sharing direct contact right now. Send an enquiry below.</p>;
  }
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(async () => setResult(await revealContact(coachId)))}
      className="mt-1 w-full rounded-xl border border-ink px-4 py-2 text-sm font-semibold text-ink hover:bg-ink hover:text-white disabled:opacity-60"
    >
      {pending ? "Loading…" : `Show ${what}`}
    </button>
  );
}
