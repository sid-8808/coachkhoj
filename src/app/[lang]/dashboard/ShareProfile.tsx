"use client";

import { useState } from "react";

/** WhatsApp share + copy link for the coach's public profile. */
export function ShareProfile({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep"
      >
        Share on WhatsApp
      </a>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {}
        }}
        className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold hover:border-ink"
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
    </>
  );
}
