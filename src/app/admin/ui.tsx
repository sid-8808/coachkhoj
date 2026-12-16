"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFormStatus } from "react-dom";

export const inputCls = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-ink";

export function SaveButton({ children = "Save", danger = false }: { children?: React.ReactNode; danger?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`h-10 rounded-xl px-4 text-sm font-semibold disabled:opacity-50 ${danger ? "border border-ink text-ink" : "bg-gold text-ink hover:bg-gold-deep"}`}
    >
      {pending ? "Saving…" : children}
    </button>
  );
}

/** Confirms before submitting (for deletes). */
export function ConfirmButton({ children, message }: { children: React.ReactNode; message: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className="h-10 rounded-xl border border-line px-4 text-sm hover:border-ink disabled:opacity-50"
    >
      {children}
    </button>
  );
}

const NAV = [
  ["/admin", "Overview"],
  ["/admin/content", "Stories & guides"],
  ["/admin/courses", "Learn courses"],
  ["/admin/national", "National coaches"],
  ["/admin/coaches", "Coach profiles"],
  ["/admin/featured", "Coach of the Day"],
  ["/admin/inbox", "Inbox"],
  ["/admin/proofs", "Certificates"],
  ["/admin/settings", "Site settings"],
] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col">
      {NAV.map(([href, label]) => {
        const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm ${active ? "bg-ink text-white" : "hover:bg-surface"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Label({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}
