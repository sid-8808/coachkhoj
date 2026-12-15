"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { saveProfile } from "./actions";
import { inputCls } from "@/components/Forms";
import { VISIBILITY_LABELS, type Visibility } from "@/lib/consent";
import { browserClient } from "@/lib/supabase/browser";

type CoachRow = {
  id: string;
  full_name: string;
  headline: string | null;
  bio: string | null;
  sport_id: number;
  city_id: number | null;
  area: string | null;
  languages: string[];
  years_experience: number | null;
  fee_min: number | null;
  fee_max: number | null;
  fee_unit: string;
  training_modes: string[];
  age_groups: string[];
  achievements: { year?: string | number; title: string; source_url?: string }[];
  certifications: { title: string; issuer?: string; year?: string | number }[];
  photo_url: string | null;
  website_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  linkedin_url: string | null;
  featured_opt_in: boolean;
  status: string;
} | null;

const MODES = [
  ["private", "Private 1-on-1"],
  ["group", "Group batches"],
  ["online", "Online"],
  ["camp", "Camps"],
];
const AGES = [
  ["kids", "Kids (5–12)"],
  ["teens", "Teens (13–17)"],
  ["adults", "Adults"],
  ["pro", "Competitive athletes"],
];

export function ProfileEditor({
  userId,
  coach,
  contact,
  sports,
  cities,
  needsBaseConsent,
}: {
  userId: string;
  coach: CoachRow;
  contact: { email: string; phone: string; emailVisibility: Visibility; phoneVisibility: Visibility };
  needsBaseConsent: boolean;
  sports: { id: number; name: string }[];
  cities: { id: number; name: string; state: string | null }[];
}) {
  const [state, action, pending] = useActionState(saveProfile, null);
  const [photo, setPhoto] = useState(coach?.photo_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const published = coach?.status === "published";

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setUploadErr("Use a JPG, PNG or WebP image.");
    if (file.size > 2 * 1024 * 1024) return setUploadErr("Image must be under 2 MB.");
    const sb = browserClient();
    if (!sb) return;
    setUploading(true);
    const path = `${userId}/photo-${Date.now()}.${file.type.split("/")[1]}`;
    const { error } = await sb.storage.from("coach-photos").upload(path, file, { upsert: true, cacheControl: "31536000" });
    setUploading(false);
    if (error) return setUploadErr("Upload failed. Please try another image.");
    setPhoto(sb.storage.from("coach-photos").getPublicUrl(path).data.publicUrl);
  }

  const achievementsText = (coach?.achievements ?? []).map((a) => [a.year ?? "", a.title, a.source_url ?? ""].join(" | ")).join("\n");
  const certText = (coach?.certifications ?? []).map((c) => [c.title, c.issuer ?? "", c.year ?? ""].join(" | ")).join("\n");

  return (
    <form action={action} className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <div className="grid gap-8">
        <Group title="Basics">
          <div className="flex items-center gap-5">
            <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-2xl bg-surface text-xs text-muted">
              {photo ? <Image src={photo} alt="Your photo" width={96} height={96} className="h-24 w-24 object-cover" /> : "No photo"}
            </div>
            <label className="text-sm">
              <span className="mb-1 block font-medium">Profile photo</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhoto} className="text-sm" />
              <span className="mt-1 block text-xs text-muted">{uploading ? "Uploading…" : uploadErr || "A clear photo of you coaching works best. Max 2 MB."}</span>
            </label>
            <input type="hidden" name="photo_url" value={photo} />
          </div>
          <Row>
            <F label="Full name *">
              <input name="full_name" required maxLength={120} defaultValue={coach?.full_name ?? ""} className={inputCls} />
            </F>
            <F label="Main sport *">
              <select name="sport_id" required defaultValue={coach?.sport_id ?? ""} className={inputCls}>
                <option value="">Choose…</option>
                {sports.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </F>
          </Row>
          <F label="Headline" hint="One line parents will see first, e.g. “BWF Level 2 coach training juniors for state events”.">
            <input name="headline" maxLength={160} defaultValue={coach?.headline ?? ""} className={inputCls} />
          </F>
          <F label="About you">
            <textarea name="bio" rows={6} maxLength={5000} defaultValue={coach?.bio ?? ""} className={inputCls} />
          </F>
        </Group>

        <Group title="Where and how you coach">
          <Row>
            <F label="City">
              <select name="city_id" defaultValue={coach?.city_id ?? ""} className={inputCls}>
                <option value="">Choose…</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.state ? `, ${c.state}` : ""}
                  </option>
                ))}
              </select>
            </F>
            <F label="Area / ground">
              <input name="area" maxLength={120} defaultValue={coach?.area ?? ""} placeholder="e.g. Andheri West" className={inputCls} />
            </F>
          </Row>
          <Row>
            <F label="Years coaching">
              <input name="years_experience" type="number" min={0} max={70} defaultValue={coach?.years_experience ?? ""} className={inputCls} />
            </F>
            <F label="Languages" hint="Comma separated">
              <input name="languages" defaultValue={coach?.languages.join(", ") ?? ""} placeholder="Hindi, English" className={inputCls} />
            </F>
          </Row>
          <Checks name="training_modes" label="Formats" options={MODES} selected={coach?.training_modes ?? []} />
          <Checks name="age_groups" label="Who you coach" options={AGES} selected={coach?.age_groups ?? []} />
          <div className="grid gap-3 sm:grid-cols-3">
            <F label="Fee from (₹)">
              <input name="fee_min" type="number" min={0} defaultValue={coach?.fee_min ?? ""} className={inputCls} />
            </F>
            <F label="Fee up to (₹)">
              <input name="fee_max" type="number" min={0} defaultValue={coach?.fee_max ?? ""} className={inputCls} />
            </F>
            <F label="Per">
              <select name="fee_unit" defaultValue={coach?.fee_unit ?? "month"} className={inputCls}>
                <option value="month">Month</option>
                <option value="session">Session</option>
                <option value="hour">Hour</option>
              </select>
            </F>
          </div>
        </Group>

        <Group title="Record">
          <F label="Achievements" hint="One per line: year | achievement | public link (optional)">
            <textarea
              name="achievements"
              rows={5}
              defaultValue={achievementsText}
              placeholder={"2023 | Trainee won U-17 state gold | https://…\n2019 | Coached district team to finals"}
              className={`${inputCls} font-mono text-xs`}
            />
          </F>
          <F label="Certifications" hint="One per line: certificate | issuer | year">
            <textarea
              name="certifications"
              rows={4}
              defaultValue={certText}
              placeholder={"Level 2 Coach | BWF | 2018\nDiploma in Sports Coaching | NIS Patiala | 2012"}
              className={`${inputCls} font-mono text-xs`}
            />
          </F>
        </Group>

        <Group title="Links and contact">
          <Row>
            <F label="Website">
              <input name="website_url" defaultValue={coach?.website_url ?? ""} className={inputCls} />
            </F>
            <F label="Instagram">
              <input name="instagram_url" defaultValue={coach?.instagram_url ?? ""} className={inputCls} />
            </F>
          </Row>
          <Row>
            <F label="YouTube">
              <input name="youtube_url" defaultValue={coach?.youtube_url ?? ""} className={inputCls} />
            </F>
            <F label="LinkedIn">
              <input name="linkedin_url" defaultValue={coach?.linkedin_url ?? ""} className={inputCls} />
            </F>
          </Row>
          <div className="rounded-2xl bg-gold-soft/60 p-4 text-sm">
            <p className="font-semibold">Sharing your contact details is your choice</p>
            <p className="mt-1 text-ink/80">
              Your email and phone are private by default. Parents can always reach you through the enquiry form without
              seeing them. Choose for each one whether to share it. You can change or withdraw this at any time, and we record
              each choice with the date.
            </p>
          </div>
          <Row>
            <F label="Email" hint="We send enquiry alerts here.">
              <input name="contact_email" type="email" defaultValue={contact.email} className={inputCls} />
            </F>
            <F label="Share my email">
              <select name="email_visibility" defaultValue={contact.emailVisibility} className={inputCls}>
                {(Object.keys(VISIBILITY_LABELS) as Visibility[]).map((v) => (
                  <option key={v} value={v}>
                    {VISIBILITY_LABELS[v]}
                  </option>
                ))}
              </select>
            </F>
          </Row>
          <Row>
            <F label="Phone">
              <input name="contact_phone" type="tel" maxLength={20} defaultValue={contact.phone} className={inputCls} />
            </F>
            <F label="Share my phone">
              <select name="phone_visibility" defaultValue={contact.phoneVisibility} className={inputCls}>
                {(Object.keys(VISIBILITY_LABELS) as Visibility[]).map((v) => (
                  <option key={v} value={v}>
                    {VISIBILITY_LABELS[v]}
                  </option>
                ))}
              </select>
            </F>
          </Row>
          <p className="text-xs text-muted">
            “Share with people who send me an enquiry” shows the detail to a parent only after they send you an enquiry.
            “Show publicly” puts it on your profile page, where anyone, including spammers, can see it.
          </p>
        </Group>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="grid gap-4 rounded-3xl border border-line bg-surface p-6">
          <p className="text-sm">
            Status: <strong>{published ? "Published" : coach ? "Draft" : "Not created"}</strong>
          </p>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" name="featured_opt_in" defaultChecked={coach?.featured_opt_in ?? true} className="mt-0.5" />
            Feature me as Coach of the Day
          </label>
          {needsBaseConsent && (
            <div className="grid gap-2 rounded-xl border border-line bg-white p-3">
              <label className="flex gap-2 text-sm">
                <input type="checkbox" name="age_18_plus" required className="mt-0.5" />I am 18 or older.
              </label>
              <label className="flex gap-2 text-sm">
                <input type="checkbox" name="terms_privacy" required className="mt-0.5" />
                <span>
                  I agree to the{" "}
                  <a href="/terms" target="_blank" className="underline">Terms</a> and the{" "}
                  <a href="/privacy" target="_blank" className="underline">Privacy Policy</a>, and to CoachKhoj storing my profile details to run my account.
                </span>
              </label>
            </div>
          )}
          {!published && (
            <label className="flex gap-2 text-sm">
              <input type="checkbox" name="consent" className="mt-0.5" />
              These details are accurate and I agree to publish them on CoachKhoj.
            </label>
          )}
          {state && (
            <p role={state.ok ? "status" : "alert"} className={`text-sm font-medium ${state.ok ? "text-ink" : "text-brand-red"}`}>
              {state.message}
            </p>
          )}
          <button name="intent" value="save" disabled={pending || uploading} className="rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold hover:border-ink disabled:opacity-60">
            {pending ? "Saving…" : "Save"}
          </button>
          {published ? (
            <button name="intent" value="unpublish" disabled={pending} className="text-sm text-muted underline">
              Unpublish (hide from public)
            </button>
          ) : (
            <button name="intent" value="publish" disabled={pending || uploading} className="rounded-xl bg-gold px-5 py-3 text-sm font-semibold hover:bg-gold-deep disabled:opacity-60">
              Publish my profile
            </button>
          )}
        </div>
      </aside>
    </form>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-4 rounded-3xl border border-line p-6">
      <legend className="px-2 font-display text-xl font-semibold">{title}</legend>
      {children}
    </fieldset>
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

function Checks({ name, label, options, selected }: { name: string; label: string; options: string[][]; selected: string[] }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, l]) => (
          <label key={v} className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm has-[:checked]:border-ink has-[:checked]:bg-gold-soft">
            <input type="checkbox" name={name} value={v} defaultChecked={selected.includes(v)} className="sr-only" />
            {l}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
