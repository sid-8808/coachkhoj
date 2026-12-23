"use client";

import { useActionState } from "react";
import { inputCls } from "@/components/Forms";
import { EMPLOYMENT, PAY_UNITS } from "@/lib/orgs";
import { inviteCoach, saveJob } from "../../actions";

export function JobForm({
  orgId,
  sports,
  cities,
  defaultCity,
}: {
  orgId: string;
  sports: { id: number; name: string }[];
  cities: { id: number; name: string; state: string | null }[];
  defaultCity: number | null;
}) {
  const [state, action, pending] = useActionState(saveJob, null);
  return (
    <form action={action} className="mt-4 grid gap-4" key={state?.ok ? "done" : "form"}>
      <input type="hidden" name="org_id" value={orgId} />
      <label className="grid gap-1.5 text-sm font-medium">
        Job title *
        <input name="title" required maxLength={120} placeholder="e.g. Football coach for U-12 evening batch" className={inputCls} />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-1.5 text-sm font-medium">
          Sport
          <select name="sport_id" defaultValue="" className={inputCls}>
            <option value="">Any / multi-sport</option>
            {sports.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          City
          <select name="city_id" defaultValue={defaultCity ?? ""} className={inputCls}>
            <option value="">Choose…</option>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Area
          <input name="area" maxLength={120} className={inputCls} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <label className="grid gap-1.5 text-sm font-medium">
          Type *
          <select name="employment" required defaultValue="part_time" className={inputCls}>
            {EMPLOYMENT.map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Pay from (₹)
          <input name="pay_min" type="number" min={0} className={inputCls} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Pay up to (₹)
          <input name="pay_max" type="number" min={0} className={inputCls} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Per
          <select name="pay_unit" defaultValue="month" className={inputCls}>
            {PAY_UNITS.map(([k, l]) => (
              <option key={k} value={k}>
                {l.replace("per ", "")}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="grid gap-1.5 text-sm font-medium">
        Description *
        <textarea
          name="description"
          required
          rows={5}
          maxLength={4000}
          placeholder="Who you're looking for, timings, ages and levels, certifications needed, how you'll pay."
          className={inputCls}
        />
        <span className="text-xs font-normal text-muted">Jobs can&apos;t ask coaches to pay any fee or deposit. Each post is checked before it goes live, and stays up 60 days.</span>
      </label>
      {state && <p className={`text-sm ${state.ok ? "" : "text-brand-red"}`} aria-live="polite">{state.message}</p>}
      <div>
        <button disabled={pending} className="rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-ink hover:bg-gold-deep disabled:opacity-60">
          {pending ? "Sending…" : "Send job for approval"}
        </button>
      </div>
    </form>
  );
}

export function InviteCoach({ orgId }: { orgId: string }) {
  const [state, action, pending] = useActionState(inviteCoach, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
      <input type="hidden" name="org_id" value={orgId} />
      <label className="grid gap-1.5 text-sm font-medium">
        Coach&apos;s CoachKhoj profile link
        <input name="profile" required placeholder="coachkhoj.com/coach/…" className={inputCls} />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Their role
        <input name="role" maxLength={60} placeholder="e.g. Head coach" className={inputCls} />
      </label>
      <button disabled={pending} className="h-10 rounded-xl bg-gold px-4 text-sm font-semibold text-ink hover:bg-gold-deep disabled:opacity-60">
        {pending ? "Sending…" : "Invite"}
      </button>
      {state && <p className={`text-sm sm:col-span-3 ${state.ok ? "" : "text-brand-red"}`}>{state.message}</p>}
    </form>
  );
}
