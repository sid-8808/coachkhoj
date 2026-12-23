"use client";

import { useState } from "react";

/** Ready-made profile cards for WhatsApp status and Instagram, with a QR code to the profile. */
export function ShareCards({ slug, name }: { slug: string; name: string }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const cards = [
    { key: "story", label: "Status / Story", hint: "WhatsApp status, Instagram story", ratio: "aspect-[9/16]" },
    { key: "square", label: "Post", hint: "Instagram, Facebook, WhatsApp groups", ratio: "aspect-square" },
  ];

  async function share(format: string) {
    setBusy(format);
    setNote("");
    const src = `/coach/${slug}/card?format=${format}`;
    const filename = `${slug}-coachkhoj-${format}.png`;
    try {
      const blob = await (await fetch(src)).blob();
      const file = new File([blob], filename, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `Train with ${name} — find me on CoachKhoj` });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        URL.revokeObjectURL(a.href);
        setNote("Saved to your downloads. Post it on WhatsApp status or Instagram.");
      }
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setNote("Couldn't make the card. Try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="rounded-3xl border border-line p-6">
      <h2 className="font-display text-xl font-semibold">Share your profile card</h2>
      <p className="mt-1 text-sm text-muted">
        Your photo, sport, highlights and a QR code that opens your profile. Every share brings parents straight to you.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:max-w-md">
        {cards.map((c) => (
          <div key={c.key} className="flex flex-col">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/coach/${slug}/card?format=${c.key}`} alt={`${c.label} card preview`} loading="lazy" className={`${c.ratio} w-full rounded-xl border border-line object-cover`} />
            <button
              type="button"
              onClick={() => share(c.key)}
              disabled={busy !== null}
              className="mt-2 rounded-xl bg-gold px-3 py-2 text-sm font-semibold text-ink hover:bg-gold-deep disabled:opacity-60"
            >
              {busy === c.key ? "Making…" : `Share ${c.label.toLowerCase()}`}
            </button>
            <p className="mt-1 text-xs text-muted">{c.hint}</p>
          </div>
        ))}
      </div>
      {note && <p className="mt-3 text-sm text-muted" aria-live="polite">{note}</p>}
    </section>
  );
}
