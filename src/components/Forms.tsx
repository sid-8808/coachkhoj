"use client";

import { useActionState, useState } from "react";
import type { FormState } from "@/app/[lang]/actions";

type Action = (prev: FormState, fd: FormData) => Promise<FormState>;

export const inputCls =
  "w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm text-ink outline-none placeholder:text-muted/70 focus:border-ink";

/** Shared wrapper: honeypot, timing field, status message. */
export function ActionForm({
  action,
  submitLabel,
  children,
  hidden = {},
}: {
  action: Action;
  submitLabel: string;
  children: React.ReactNode;
  hidden?: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [startedAt] = useState(() => String(Date.now()));

  if (state?.ok) {
    return (
      <div role="status" className="rounded-2xl border border-gold bg-gold-soft p-5 text-sm">
        <p className="font-medium">{state.message}</p>
        {state.contact && (
          <div className="mt-3 border-t border-gold/40 pt-3">
            <p className="font-semibold">The coach has chosen to share their contact details with you:</p>
            <ul className="mt-1 space-y-0.5">
              {state.contact.phone && (
                <li>
                  Phone: <a className="underline" href={`tel:${state.contact.phone}`}>{state.contact.phone}</a>
                </li>
              )}
              {state.contact.email && (
                <li>
                  Email: <a className="underline" href={`mailto:${state.contact.email}`}>{state.contact.email}</a>
                </li>
              )}
            </ul>
            <p className="mt-2 text-xs text-muted">Please use these only to discuss coaching.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <form action={formAction} className="grid gap-3">
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <input type="hidden" name="started_at" value={startedAt} />
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {children}
      {state && !state.ok && (
        <p role="alert" className="text-sm font-medium text-brand-red">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-gold px-5 py-3 text-sm font-semibold text-ink hover:bg-gold-deep disabled:opacity-60"
      >
        {pending ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}

export function Field({
  label,
  name,
  type = "text",
  required = false,
  placeholder,
  textarea = false,
  maxLength,
  defaultValue,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  textarea?: boolean;
  maxLength?: number;
  defaultValue?: string;
  autoComplete?: string;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      <span>
        {label}
        {!required && <span className="font-normal text-muted"> (optional)</span>}
      </span>
      {textarea ? (
        <textarea name={name} required={required} placeholder={placeholder} maxLength={maxLength} rows={4} defaultValue={defaultValue} className={inputCls} />
      ) : (
        <input
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
          maxLength={maxLength}
          defaultValue={defaultValue}
          autoComplete={autoComplete}
          className={inputCls}
        />
      )}
    </label>
  );
}

export function Check({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <label className="flex gap-2.5 text-sm">
      <input type="checkbox" name={name} required className="mt-1 h-4 w-4 shrink-0 accent-[#F5B800]" />
      <span>{children}</span>
    </label>
  );
}
