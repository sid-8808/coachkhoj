"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { inputCls } from "@/components/Forms";
import { ORG_TYPES } from "@/lib/orgs";
import { browserClient } from "@/lib/supabase/browser";
import { saveOrg } from "./actions";

export type OrgRow = {
  id: string;
  name: string;
  org_type: string;
  about: string | null;
  city_id: number | null;
  area: string | null;
  website_url: string | null;
  logo_url: string | null;
  founded_year: number | null;
  sport_ids: number[];
  rep_name: string;
  rep_role: string;
  rep_email: string;
  rep_phone: string | null;
  proof_path: string | null;
};

export function OrgForm({
  userId,
  org,
  sports,
  cities,
}: {
  userId: string;
  org?: OrgRow | null;
  sports: { id: number; name: string; esports?: boolean }[];
  cities: { id: number; name: string; state: string | null }[];
}) {
  const [state, action, pending] = useActionState(saveOrg, null);
  const [logo, setLogo] = useState(org?.logo_url ?? "");
  const [proof, setProof] = useState(org?.proof_path ?? "");
  const [proofName, setProofName] = useState(org?.proof_path ? "Document on file" : "");
  const [busy, setBusy] = useState<"" | "logo" | "proof">("");
  const [err, setErr] = useState("");

  async function upload(kind: "logo" | "proof", file: File) {
    setErr("");
    const sb = browserClient();
    if (!sb) return;
    const okTypes = kind === "logo" ? ["image/jpeg", "image/png", "image/webp"] : ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!okTypes.includes(file.type)) return setErr(kind === "logo" ? "Logo must be JPG, PNG or WebP." : "Proof must be a PDF, JPG or PNG.");
    if (file.size > (kind === "logo" ? 2 : 5) * 1024 * 1024) return setErr(kind === "logo" ? "Logo must be under 2 MB." : "Proof must be under 5 MB.");
    setBusy(kind);
    const ext = file.type === "application/pdf" ? "pdf" : file.type.split("/")[1];
    const bucket = kind === "logo" ? "coach-photos" : "org-proofs";
    const path = `${userId}/${kind === "logo" ? "org-logo" : "org-proof"}-${Date.now()}.${ext}`;
    const { error } = await sb.storage.from(bucket).upload(path, file, { upsert: true, cacheControl: "31536000" });
    setBusy("");
    if (error) return setErr("Upload failed. Please try again.");
    if (kind === "logo") setLogo(sb.storage.from(bucket).getPublicUrl(path).data.publicUrl);
    else {
      setProof(path);
      setProofName(file.name);
    }
  }

  return (
    <form action={action} className="grid gap-8">
      {org && <input type="hidden" name="id" value={org.id} />}
      <input type="hidden" name="logo_url" value={logo} />
      <input type="hidden" name="proof_path" value={proof} />

      <fieldset className="grid gap-4 rounded-3xl border border-line p-6">
        <legend className="px-2 font-display text-xl font-semibold">About the organisation</legend>
        <div className="flex items-center gap-4">
          <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-surface text-xs text-muted">
            {logo ? <Image src={logo} alt="Logo" width={80} height={80} className="h-20 w-20 object-cover" /> : "Logo"}
          </span>
          <label className="text-sm">
            <span className="cursor-pointer rounded-xl border border-ink px-4 py-2 font-semibold hover:bg-ink hover:text-white">
              {busy === "logo" ? "Uploading…" : logo ? "Change logo" : "Upload logo"}
            </span>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && upload("logo", e.target.files[0])} />
            <span className="mt-2 block text-xs text-muted">Optional. Square image, under 2 MB.</span>
          </label>
        </div>
        <Row>
          <F label="Organisation name *">
            <input name="name" required maxLength={120} defaultValue={org?.name ?? ""} className={inputCls} />
          </F>
          <F label="Type *">
            <select name="org_type" required defaultValue={org?.org_type ?? ""} className={inputCls}>
              <option value="" disabled>
                Choose…
              </option>
              {ORG_TYPES.map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </F>
        </Row>
        <F label="About" hint="What you do, ages and levels you train, facilities, achievements.">
          <textarea name="about" rows={5} maxLength={4000} defaultValue={org?.about ?? ""} className={inputCls} />
        </F>
        <Row>
          <F label="City">
            <select name="city_id" defaultValue={org?.city_id ?? ""} className={inputCls}>
              <option value="">Choose…</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.state ? `, ${c.state}` : ""}
                </option>
              ))}
            </select>
          </F>
          <F label="Area">
            <input name="area" maxLength={120} defaultValue={org?.area ?? ""} placeholder="e.g. Dadar West" className={inputCls} />
          </F>
        </Row>
        <Row>
          <F label="Website">
            <input name="website_url" type="url" maxLength={300} defaultValue={org?.website_url ?? ""} placeholder="https://" className={inputCls} />
          </F>
          <F label="Founded (year)">
            <input name="founded_year" type="number" min={1800} max={2100} defaultValue={org?.founded_year ?? ""} className={inputCls} />
          </F>
        </Row>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Sports</legend>
          <div className="flex flex-wrap gap-2">
            {sports.map((s) => (
              <label key={s.id} className="flex cursor-pointer items-center rounded-full border border-line px-3 py-1.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-gold-soft">
                <input type="checkbox" name="sport_ids" value={s.id} defaultChecked={org?.sport_ids.includes(s.id)} className="sr-only" />
                {s.name}
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>

      <fieldset className="grid gap-4 rounded-3xl border border-gold bg-gold-soft/30 p-6">
        <legend className="px-2 font-display text-xl font-semibold">Verification (only CoachKhoj sees this)</legend>
        <p className="text-sm text-muted">
          We check that you represent this organisation before its page goes live or it can post jobs. Use an official email (for
          example name@youracademy.in) and upload one proof: registration or affiliation certificate, GST certificate, or a letter on
          letterhead signed by the head of the organisation.
        </p>
        <Row>
          <F label="Your name *">
            <input name="rep_name" required maxLength={120} defaultValue={org?.rep_name ?? ""} autoComplete="name" className={inputCls} />
          </F>
          <F label="Your role *">
            <input name="rep_role" required maxLength={80} defaultValue={org?.rep_role ?? ""} placeholder="e.g. Director, Sports head" className={inputCls} />
          </F>
        </Row>
        <Row>
          <F label="Official email *">
            <input name="rep_email" type="email" required maxLength={200} defaultValue={org?.rep_email ?? ""} className={inputCls} />
          </F>
          <F label="Phone">
            <input name="rep_phone" type="tel" maxLength={20} defaultValue={org?.rep_phone ?? ""} className={inputCls} />
          </F>
        </Row>
        <label className="text-sm">
          <span className="font-medium">Proof document {org ? "" : "*"}</span>
          <span className="mt-2 flex flex-wrap items-center gap-3">
            <span className="cursor-pointer rounded-xl border border-ink bg-white px-4 py-2 font-semibold hover:bg-ink hover:text-white">
              {busy === "proof" ? "Uploading…" : proof ? "Replace document" : "Upload document"}
            </span>
            <span className="text-xs text-muted">{proofName || "PDF, JPG or PNG, under 5 MB"}</span>
          </span>
          <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && upload("proof", e.target.files[0])} />
        </label>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="declare" required className="mt-1" />
          <span>
            I am authorised to represent this organisation on CoachKhoj. I understand CoachKhoj keeps these verification details private
            and uses them only to check this page.
          </span>
        </label>
      </fieldset>

      {err && <p className="text-sm text-brand-red">{err}</p>}
      {state && <p className={`text-sm ${state.ok ? "" : "text-brand-red"}`} aria-live="polite">{state.message}</p>}
      <div>
        <button disabled={pending || busy !== ""} className="rounded-xl bg-gold px-6 py-3 text-sm font-semibold text-ink hover:bg-gold-deep disabled:opacity-60">
          {pending ? "Saving…" : org ? "Save changes" : "Submit for verification"}
        </button>
      </div>
    </form>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}
function F({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}
