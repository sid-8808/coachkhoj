"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { inputCls } from "@/components/Forms";
import { browserClient } from "@/lib/supabase/browser";

function safeNext(v: string | null) {
  return v && v.startsWith("/") && !v.startsWith("//") ? v : "/dashboard";
}

export function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">(params.get("error") ? "error" : "idle");
  const [msg, setMsg] = useState(params.get("error") ? "That sign-in link has expired. Please request a new one." : "");

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function onEmail(e: React.FormEvent) {
    e.preventDefault();
    const sb = browserClient();
    if (!sb) {
      setState("error");
      setMsg("Sign-in is not configured yet.");
      return;
    }
    setState("sending");
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo(), shouldCreateUser: true } });
    if (error) {
      setState("error");
      setMsg(error.message.includes("rate") ? "Too many attempts. Please wait a minute and try again." : error.message);
    } else {
      setState("sent");
    }
  }

  async function onGoogle() {
    const sb = browserClient();
    if (!sb) return;
    await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo() } });
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-gold bg-gold-soft p-5 text-sm">
        <p className="font-semibold">Check your inbox</p>
        <p className="mt-1">We sent a sign-in link to {email}. Open it on this device to continue.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <form onSubmit={onEmail} className="grid gap-3">
        <label className="grid gap-1.5 text-sm font-medium">
          Email
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
        </label>
        {state === "error" && (
          <p role="alert" className="text-sm text-brand-red">
            {msg}
          </p>
        )}
        <button type="submit" disabled={state === "sending"} className="rounded-xl bg-gold px-5 py-3 text-sm font-semibold hover:bg-gold-deep disabled:opacity-60">
          {state === "sending" ? "Sending…" : "Email me a sign-in link"}
        </button>
      </form>
      {process.env.NEXT_PUBLIC_GOOGLE_AUTH === "on" && (
        <>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>
          <button onClick={onGoogle} className="rounded-xl border border-line px-5 py-3 text-sm font-semibold hover:border-ink">
            Continue with Google
          </button>
        </>
      )}
      <p className="text-xs text-muted">
        We use your email only to sign you in and send enquiry alerts. Coaches must be 18 or older. Before your profile is
        saved we ask for your consent. See our{" "}
        <Link href="/privacy" className="underline">Privacy Policy</Link>.
      </p>
    </div>
  );
}
