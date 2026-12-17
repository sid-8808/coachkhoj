"use client";

import { useState, useTransition } from "react";
import { revealContact } from "./contact";

type Contact = { email: string | null; phone: string | null };

export function ContactReveal({ coachId, hasPhone, hasEmail }: { coachId: string; hasPhone: boolean; hasEmail: boolean }) {
  const [contact, setContact] = useState<Contact | null>(null);
  const [pending, start] = useTransition();
  if (contact) {
    return (
      <div className="space-y-1">
        {contact.phone && (
          <p>
            Phone: <a className="font-semibold underline" href={`tel:${contact.phone}`}>{contact.phone}</a>
          </p>
        )}
        {contact.email && (
          <p>
            Email: <a className="font-semibold underline" href={`mailto:${contact.email}`}>{contact.email}</a>
          </p>
        )}
      </div>
    );
  }
  const label = hasPhone && hasEmail ? "Show phone and email" : hasPhone ? "Show phone number" : "Show email";
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(async () => setContact((await revealContact(coachId)) ?? { email: null, phone: null }))}
      className="mt-1 w-full rounded-xl border border-ink px-4 py-2 text-sm font-semibold text-ink hover:bg-ink hover:text-white disabled:opacity-60"
    >
      {pending ? "Loading…" : label}
    </button>
  );
}
