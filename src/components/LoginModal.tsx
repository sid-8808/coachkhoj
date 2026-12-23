"use client";

import { T } from "@/components/T";
import { Suspense, useEffect, useRef } from "react";
import { LoginForm } from "@/app/[lang]/login/LoginForm";

/** Sign-in pop-up. After signing in (code or Google), the person comes back to `next`. */
export function LoginModal({ open, onClose, next, title, intro }: { open: boolean; onClose: () => void; next: string; title: string; intro?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="login-modal-title"
      className="m-auto w-[min(440px,calc(100vw-2rem))] rounded-3xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/50"
    >
      <div className="max-h-[85vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="login-modal-title" className="font-display text-2xl font-semibold">
              <T>{title}</T>
            </h2>
            {intro && <p className="mt-1 text-sm text-muted"><T>{intro}</T></p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 rounded-full p-2 text-xl leading-none hover:bg-surface">
            ×
          </button>
        </div>
        <div className="mt-5">{open && <Suspense fallback={null}><LoginForm nextOverride={next} coachOnly /></Suspense>}</div>
      </div>
    </dialog>
  );
}
