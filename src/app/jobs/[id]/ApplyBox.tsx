"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { LoginModal } from "@/components/LoginModal";
import { inputCls } from "@/components/Forms";
import { applyToJob } from "./actions";

export function ApplyBox({ jobId, orgName }: { jobId: string; orgName: string }) {
  const [state, action, pending] = useActionState(applyToJob, null);
  const [closedFor, setClosedFor] = useState<typeof state>(null);
  const needLogin = Boolean(state && !state.ok && /log in/i.test(state.message)) && closedFor !== state;
  if (state?.ok)
    return (
      <div className="rounded-3xl border border-line bg-surface p-6">
        <p className="font-display text-xl font-semibold">Applied</p>
        <p className="mt-2 text-sm">{state.message}</p>
      </div>
    );
  return (
    <form action={action} className="grid gap-3 rounded-3xl border border-line bg-surface p-6">
      <h2 className="font-display text-xl font-semibold">Apply with your profile</h2>
      <p className="text-sm text-muted">{orgName} sees your CoachKhoj profile plus what you add here.</p>
      <input type="hidden" name="job_id" value={jobId} />
      <textarea name="message" rows={4} maxLength={1500} placeholder="Why you're a good fit, availability, notice period." className={inputCls} />
      <input name="share_phone" type="tel" maxLength={20} placeholder="Phone to share" autoComplete="tel" className={inputCls} />
      <input name="share_email" type="email" maxLength={200} placeholder="Email to share" autoComplete="email" className={inputCls} />
      <label className="flex items-start gap-2 text-xs">
        <input type="checkbox" name="consent" required className="mt-0.5" />
        <span>I agree to CoachKhoj sharing my profile, message and the contact details above with {orgName} for this job.</span>
      </label>
      {state && !state.ok && (
        <p className="text-sm text-brand-red">
          {/log in/i.test(state.message) ? "Log in to apply." : state.message}{" "}
          {/profile first/i.test(state.message) && (
            <Link href="/dashboard/profile" className="underline">
              Go to my profile
            </Link>
          )}
        </p>
      )}
      <button disabled={pending} className="rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep disabled:opacity-60">
        {pending ? "Sending…" : "Send application"}
      </button>
      <LoginModal open={needLogin} onClose={() => setClosedFor(state)} next={`/jobs/${jobId}`} title="Log in to apply" intro="Free for coaches. You'll come straight back to this job." />
    </form>
  );
}
