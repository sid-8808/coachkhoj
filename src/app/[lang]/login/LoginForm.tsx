"use client";
import { useT } from "@/lib/i18n/client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { inputCls } from "@/components/Forms";
import { browserClient } from "@/lib/supabase/browser";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";

function safeNext(v: string | null) {
  return v && v.startsWith("/") && !v.startsWith("//") ? v : "/welcome";
}

type Social = "google" | "apple" | "facebook";
const SOCIAL: { id: Social; label: string; icon: React.ReactNode }[] = [
  {
    id: "google",
    label: "Continue with Google",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.1 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.8H12z"
        />
      </svg>
    ),
  },
  {
    id: "apple",
    label: "Continue with Apple",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="currentColor"
          d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2.1-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z"
        />
      </svg>
    ),
  },
  {
    id: "facebook",
    label: "Continue with Facebook",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#1877F2"
          d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"
        />
      </svg>
    ),
  },
];

/** Indian mobile numbers without a country code get +91. */
function toE164(v: string) {
  const d = v.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) return d;
  const digits = d.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return `+${digits}`;
}

export function LoginForm({
  nextOverride,
  asDefault,
  coachOnly = false,
}: {
  nextOverride?: string;
  asDefault?: "coach" | "visitor";
  coachOnly?: boolean;
} = {}) {
  const t = useT();
  const params = useSearchParams();
  const router = useRouter();
  // In a pop-up the page passes where to come back to; on /login it comes from ?next=.
  const next = nextOverride
    ? safeNext(nextOverride)
    : safeNext(params.get("next"));
  const [as, setAs] = useState<"coach" | "visitor">(
    coachOnly
      ? "coach"
      : (asDefault ??
          (params.get("as") === "visitor"
            ? "visitor"
            : params.get("as") === "coach" || next.startsWith("/dashboard")
              ? "coach"
              : "visitor")),
  );
  // Everyone passes through /welcome, which applies the role picked here (first sign-in only) and then forwards on.
  const target = `/welcome?as=${as}${next !== "/welcome" ? `&next=${encodeURIComponent(next)}` : ""}`;

  const [method, setMethod] = useState<"email" | "phone">("email");
  const [enabled, setEnabled] = useState<{ social: Social[]; phone: boolean }>({
    social: [],
    phone: false,
  });
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">(
    params.get("error") ? "error" : "idle",
  );
  const [msg, setMsg] = useState(
    params.get("error")
      ? "That sign-in link has expired. Please request a new one."
      : "",
  );
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [codeMsg, setCodeMsg] = useState("");

  // Show only the sign-in options switched on in Supabase, so there is never a button that fails.
  useEffect(() => {
    let live = true;
    fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_ANON_KEY },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((s: { external?: Record<string, boolean> } | null) => {
        if (!live || !s?.external) return;
        setEnabled({
          social: SOCIAL.map((x) => x.id).filter((id) => s.external?.[id]),
          phone: Boolean(s.external.phone),
        });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  const redirectTo = () =>
    `${window.location.origin}/auth/callback?next=${encodeURIComponent(target)}`;
  const fail = (m: string) => {
    setState("error");
    setMsg(
      m.includes("rate")
        ? "Too many attempts. Please wait a minute and try again."
        : m.includes("not authorized")
          ? "We can't send to that address yet. Please try again later or use another sign-in option."
          : m,
    );
  };

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    const sb = browserClient();
    if (!sb) return fail("Sign-in is not configured yet.");
    setState("sending");
    const { error } =
      method === "email"
        ? await sb.auth.signInWithOtp({
            email,
            options: { emailRedirectTo: redirectTo(), shouldCreateUser: true },
          })
        : await sb.auth.signInWithOtp({
            phone: toE164(phone),
            options: { shouldCreateUser: true, channel: "sms" },
          });
    if (error) fail(error.message);
    else setState("sent");
  }

  async function onCode(e: React.FormEvent) {
    e.preventDefault();
    const sb = browserClient();
    if (!sb) return;
    setChecking(true);
    setCodeMsg("");
    const token = code.trim();
    const { error } =
      method === "email"
        ? await sb.auth.verifyOtp({ email, token, type: "email" })
        : await sb.auth.verifyOtp({ phone: toE164(phone), token, type: "sms" });
    setChecking(false);
    if (error)
      return setCodeMsg(
        "That code didn't work. Check it, or request a new one.",
      );
    router.replace(target);
    router.refresh();
  }

  async function onSocial(provider: Social) {
    const sb = browserClient();
    if (!sb) return;
    await sb.auth.signInWithOAuth({
      provider,
      options: { redirectTo: redirectTo() },
    });
  }

  if (state === "sent") {
    const where = method === "email" ? email : toE164(phone);
    return (
      <div className="grid gap-4">
        <div
          role="status"
          className="rounded-2xl border border-gold bg-gold-soft p-5 text-sm"
        >
          <p className="font-semibold">
            {method === "email" ? t("Check your inbox") : t("Check your messages")}
          </p>
          <p className="mt-1">
            {t("We sent a code to")} <strong>{where}</strong>.
            {method === "email"
              ? ` ${t("You can also tap the link in the email on this device.")}`
              : ""}
          </p>
        </div>
        <form onSubmit={onCode} className="grid gap-3">
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Sign-in code")}
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,10}"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className={`${inputCls} tracking-[0.3em]`}
            />
          </label>
          {codeMsg && (
            <p role="alert" className="text-sm text-brand-red">
              {t(codeMsg)}
            </p>
          )}
          <button
            type="submit"
            disabled={checking}
            className="rounded-xl bg-gold px-5 py-3 text-sm font-semibold hover:bg-gold-deep disabled:opacity-60"
          >
            {checking ? t("Checking…") : t("Sign in")}
          </button>
          <button
            type="button"
            onClick={() => setState("idle")}
            className="text-sm text-muted underline"
          >
            {t("Start again")}
          </button>
        </form>
      </div>
    );
  }

  const socials = SOCIAL.filter((s) => enabled.social.includes(s.id));

  return (
    <div className="grid gap-4">
      {coachOnly ? (
        <p className="rounded-xl bg-gold-soft/60 p-3 text-sm">
          <strong>{t("Coach sign-in.")}</strong>{" "}
          {t("New coaches get a free account and profile; existing coaches sign in as usual.")}
        </p>
      ) : (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t("I am")}</legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["coach", "A coach", "List myself for free"],
                [
                  "visitor",
                  "A parent or athlete",
                  "Save coaches, track enquiries",
                ],
              ] as const
            ).map(([v, lbl, d]) => (
              <label
                key={v}
                className="cursor-pointer rounded-xl border-2 border-line p-3 text-sm has-[:checked]:border-ink has-[:checked]:bg-gold-soft/40"
              >
                <input
                  type="radio"
                  name="as"
                  value={v}
                  checked={as === v}
                  onChange={() => setAs(v)}
                  className="sr-only"
                />
                <span className="block font-semibold">{t(lbl)}</span>
                <span className="block text-xs text-muted">{t(d)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {socials.length > 0 && (
        <>
          <div className="grid gap-2">
            {socials.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSocial(s.id)}
                className="flex items-center justify-center gap-3 rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold hover:border-ink"
              >
                {s.icon}
                {t(s.label)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-line" /> {t("or")}{" "}
            <span className="h-px flex-1 bg-line" />
          </div>
        </>
      )}

      {enabled.phone && (
        <div
          role="tablist"
          aria-label={t("Sign in with")}
          className="grid grid-cols-2 rounded-xl bg-surface p-1 text-sm font-semibold"
        >
          {(["email", "phone"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={method === m}
              onClick={() => {
                setMethod(m);
                setState("idle");
              }}
              className={`rounded-lg py-2 ${method === m ? "bg-white shadow-sm" : "text-muted"}`}
            >
              {m === "email" ? t("Email") : t("Phone number")}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={onSend} className="grid gap-3">
        {method === "email" ? (
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Email")}
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </label>
        ) : (
          <label className="grid gap-1.5 text-sm font-medium">
            {t("Mobile number")}
            <input
              type="tel"
              required
              autoComplete="tel"
              placeholder="98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputCls}
            />
            <span className="text-xs font-normal text-muted">
              {t("Indian numbers can be entered without +91. We send a one-time code by SMS.")}
            </span>
          </label>
        )}
        {state === "error" && (
          <p role="alert" className="text-sm text-brand-red">
            {t(msg)}
          </p>
        )}
        <button
          type="submit"
          disabled={state === "sending"}
          className="rounded-xl bg-gold px-5 py-3 text-sm font-semibold hover:bg-gold-deep disabled:opacity-60"
        >
          {state === "sending"
            ? t("Sending…")
            : method === "email"
              ? t("Email me a sign-in code")
              : t("Text me a sign-in code")}
        </button>
      </form>
      <p className="text-xs text-muted">
        {t("We use your email or phone only to sign you in and send enquiry alerts. Coaches must be 18 or older. Before your profile is saved we ask for your consent. See our")}{" "}
        <Link href="/privacy" className="underline">
          {t("Privacy Policy")}
        </Link>
        .
      </p>
    </div>
  );
}
