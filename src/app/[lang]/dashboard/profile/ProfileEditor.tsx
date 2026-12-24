"use client";

import Image from "next/image";
import { useActionState, useRef, useState } from "react";
import { PROFILE_CHECKS, profileStrength } from "@/lib/profile";
import { saveProfile } from "../actions";
import { inputCls } from "@/components/Forms";
import { VISIBILITY_LABELS, type Visibility } from "@/lib/consent";
import { browserClient } from "@/lib/supabase/browser";
import { EsportsFields } from "./EsportsFields";
import { LANGS, saveLang, translator, type Lang } from "@/lib/i18n-profile";

type CoachRow = {
  esports_titles?: string[];
  esports_ranks?: Record<string, string>;
  esports_specialties?: string[];
  hours_coached?: number | null;
  academies?: { name: string; city?: string | null; area?: string | null; role?: string | null; url?: string | null; source_url?: string | null }[];
  playing_career?: string | null;
  name_local?: Record<string, string> | null;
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

const NAME_SCRIPTS = [
  ["hi", "हिन्दी"],
  ["mr", "मराठी"],
  ["ta", "தமிழ்"],
  ["te", "తెలుగు"],
  ["kn", "ಕನ್ನಡ"],
  ["bn", "বাংলা"],
] as const;

export function ProfileEditor({
  userId,
  coach,
  contact,
  sports,
  cities,
  needsBaseConsent,
  esportsTitles = [],
  initialLang = "en",
  autoNames,
}: {
  userId: string;
  coach: CoachRow;
  contact: { email: string; phone: string; emailVisibility: Visibility; phoneVisibility: Visibility };
  needsBaseConsent: boolean;
  sports: { id: number; name: string; esports?: boolean }[];
  cities: { id: number; name: string; state: string | null }[];
  esportsTitles?: { slug: string; name: string }[];
  initialLang?: Lang;
  autoNames?: Record<string, string> | null;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const t = translator(lang);
  const pickLang = (l: Lang) => {
    setLang(l);
    saveLang(l);
  };
  const [state, action, pending] = useActionState(saveProfile, null);
  const [photo, setPhoto] = useState(coach?.photo_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const published = coach?.status === "published";
  const formRef = useRef<HTMLFormElement>(null);

  type Preview = { name: string; headline: string; sportId: string; cityId: string; years: string; feeMin: string; feeMax: string; feeUnit: string; fields: Parameters<typeof profileStrength>[0] };
  const readForm = (form: HTMLFormElement | null, photoUrl: string): Preview => {
    const fd = form ? new FormData(form) : null;
    const g = (k: string) => (fd ? String(fd.get(k) ?? "") : "");
    const lines = (k: string) => g(k).split("\n").filter((l) => l.trim());
    const list = (k: string) => (fd ? fd.getAll(k).map(String) : []);
    if (!fd) {
      return {
        name: coach?.full_name ?? "", headline: coach?.headline ?? "", sportId: String(coach?.sport_id ?? ""), cityId: String(coach?.city_id ?? ""),
        years: String(coach?.years_experience ?? ""), feeMin: String(coach?.fee_min ?? ""), feeMax: String(coach?.fee_max ?? ""), feeUnit: coach?.fee_unit ?? "month",
        fields: {
          photo_url: photoUrl || null, headline: coach?.headline ?? null, bio: coach?.bio ?? null, city_id: coach?.city_id ?? null,
          years_experience: coach?.years_experience ?? null, certifications: coach?.certifications ?? [], achievements: coach?.achievements ?? [],
          fee_min: coach?.fee_min ?? null, fee_max: coach?.fee_max ?? null, languages: coach?.languages ?? [], training_modes: coach?.training_modes ?? [],
        },
      };
    }
    return {
      name: g("full_name"), headline: g("headline"), sportId: g("sport_id"), cityId: g("city_id"), years: g("years_experience"),
      feeMin: g("fee_min"), feeMax: g("fee_max"), feeUnit: g("fee_unit"),
      fields: {
        photo_url: photoUrl || null, headline: g("headline") || null, bio: g("bio") || null, city_id: g("city_id") ? Number(g("city_id")) : null,
        years_experience: g("years_experience") ? Number(g("years_experience")) : null, certifications: lines("certifications"), achievements: lines("achievements"),
        fee_min: g("fee_min") ? Number(g("fee_min")) : null, fee_max: g("fee_max") ? Number(g("fee_max")) : null,
        languages: g("languages").split(",").filter((x) => x.trim()), training_modes: list("training_modes"),
      },
    };
  };
  const [preview, setPreview] = useState<Preview>(() => readForm(null, coach?.photo_url ?? ""));
  const refresh = () => setPreview(readForm(formRef.current, photo));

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
    const url = sb.storage.from("coach-photos").getPublicUrl(path).data.publicUrl;
    setPhoto(url);
    setPreview(readForm(formRef.current, url));
  }

  const academiesText = (coach?.academies ?? []).map((a) => [a.name, a.city ?? "", a.area ?? "", a.role ?? "", a.url ?? ""].join(" | ")).join("\n");
  const achievementsText = (coach?.achievements ?? []).map((a) => [a.year ?? "", a.title, a.source_url ?? ""].join(" | ")).join("\n");
  const certText = (coach?.certifications ?? []).map((c) => [c.title, c.issuer ?? "", c.year ?? ""].join(" | ")).join("\n");

  return (
    <form ref={formRef} action={action} onInput={refresh} onChange={refresh} className="grid gap-10 lg:grid-cols-[1fr_340px]">
      <div className="grid gap-8">
        <div className="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label={t("Form language")}>
          <span className="text-muted">{t("Form language")}:</span>
          {LANGS.map(([l, label]) => (
            <button
              key={l}
              type="button"
              lang={l}
              aria-pressed={lang === l}
              onClick={() => pickLang(l)}
              className={`rounded-full border px-3 py-1 font-semibold ${lang === l ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <nav aria-label={t("Profile sections")} className="sticky top-16 z-10 -mx-1 flex gap-1 overflow-x-auto bg-white/90 py-2 text-sm backdrop-blur">
          {[
            ["#basics", t("Basics")],
            ["#where", t("Where & how")],
            ["#record", t("Record")],
            ["#contact", t("Links & contact")],
          ].map(([h, l]) => (
            <a key={h} href={h} className="shrink-0 rounded-full border border-line px-3 py-1.5 font-medium hover:border-ink">
              {l}
            </a>
          ))}
        </nav>
        <Group id="basics" title={t("Basics")}>
          <div className="flex items-center gap-5">
            <div className="grid h-24 w-24 place-items-center overflow-hidden rounded-2xl bg-surface text-xs text-muted">
              {photo ? <Image src={photo} alt="Your photo" width={96} height={96} className="h-24 w-24 object-cover" /> : "No photo"}
            </div>
            <label className="text-sm">
              <span className="mb-1 block font-medium">{t("Profile photo")}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPhoto} className="text-sm" />
              <span className="mt-1 block text-xs text-muted">{uploading ? "Uploading…" : uploadErr || "A clear photo of you coaching works best. Max 2 MB."}</span>
            </label>
            <input type="hidden" name="photo_url" value={photo} />
          </div>
          <Row>
            <F label={t("Full name *")}>
              <input name="full_name" required maxLength={120} defaultValue={coach?.full_name ?? ""} className={inputCls} />
            </F>
            <F label={t("Main sport *")}>
              <select name="sport_id" required defaultValue={coach?.sport_id ?? ""} className={inputCls}>
                <option value="">{t("Choose…")}</option>
                <optgroup label={t("Olympic sports")}>
                  {sports
                    .filter((s) => !s.esports)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </optgroup>
                <optgroup label={t("Esports")}>
                  {sports
                    .filter((s) => s.esports)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </optgroup>
              </select>
            </F>
          </Row>
          <details className="rounded-xl border border-line p-4 text-sm">
            <summary className="cursor-pointer font-semibold">{t("Your name in other languages")}</summary>
            <p className="mt-2 text-xs text-muted">{t("We wrote your name in each script automatically. Correct any that look wrong; leave a box empty to use our spelling.")}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {NAME_SCRIPTS.map(([code, label]) => (
                <label key={code} className="grid gap-1 text-xs font-medium">
                  {label}
                  <input name={`name_local_${code}`} lang={code} maxLength={120} defaultValue={coach?.name_local?.[code] ?? autoNames?.[code] ?? ""} className={inputCls} />
                </label>
              ))}
            </div>
          </details>
          <F label={t("Headline")} hint={t("One line parents will see first, e.g. “BWF Level 2 coach training juniors for state events”.")}>
            <input name="headline" maxLength={160} defaultValue={coach?.headline ?? ""} className={inputCls} />
          </F>
          <F label={t("About you")}>
            <textarea name="bio" rows={6} maxLength={5000} defaultValue={coach?.bio ?? ""} className={inputCls} />
          </F>
        </Group>

        <Group id="where" title={t("Where and how you coach")}>
          <Row>
            <F label={t("City")}>
              <select name="city_id" defaultValue={coach?.city_id ?? ""} className={inputCls}>
                <option value="">{t("Choose…")}</option>
                {cities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.state ? `, ${c.state}` : ""}
                  </option>
                ))}
              </select>
            </F>
            <F label={t("Area / ground")}>
              <input name="area" maxLength={120} defaultValue={coach?.area ?? ""} placeholder={t("e.g. Andheri West")} className={inputCls} />
            </F>
          </Row>
          <Row>
            <F label={t("Years coaching")}>
              <input name="years_experience" type="number" min={0} max={70} defaultValue={coach?.years_experience ?? ""} className={inputCls} />
            </F>
            <F label={t("Languages")} hint={t("Comma separated")}>
              <input name="languages" defaultValue={coach?.languages.join(", ") ?? ""} placeholder="Hindi, English" className={inputCls} />
            </F>
          </Row>
          {sports.find((x) => String(x.id) === preview.sportId)?.esports && (
            <EsportsFields
              titles={esportsTitles}
              selected={coach?.esports_titles ?? []}
              ranks={coach?.esports_ranks ?? {}}
              specialties={coach?.esports_specialties ?? []}
              hours={coach?.hours_coached ?? null}
            />
          )}
          <Checks name="training_modes" label={t("Formats")} options={MODES.map(([v, l]) => [v, t(l)])} selected={coach?.training_modes ?? []} />
          <Checks name="age_groups" label={t("Who you coach")} options={AGES.map(([v, l]) => [v, t(l)])} selected={coach?.age_groups ?? []} />
          <div className="grid gap-3 sm:grid-cols-3">
            <F label={t("Fee from (₹)")}>
              <input name="fee_min" type="number" min={0} defaultValue={coach?.fee_min ?? ""} className={inputCls} />
            </F>
            <F label={t("Fee up to (₹)")}>
              <input name="fee_max" type="number" min={0} defaultValue={coach?.fee_max ?? ""} className={inputCls} />
            </F>
            <F label={t("Per")}>
              <select name="fee_unit" defaultValue={coach?.fee_unit ?? "month"} className={inputCls}>
                <option value="month">{t("Month")}</option>
                <option value="session">{t("Session")}</option>
                <option value="hour">{t("Hour")}</option>
              </select>
            </F>
          </div>
        </Group>

        <Group id="record" title={t("Record")}>
          <F label={t("Academies and clubs where you coach")} hint={t("One per line: academy | city | area | your role | website (optional). List every place you coach.")}>
            <textarea
              name="academies"
              rows={3}
              defaultValue={academiesText}
              placeholder={"Shivaji Park Gymkhana | Mumbai | Dadar | Head coach | https://…\nSt. Xavier's School | Mumbai | Fort | Coach"}
              className={`${inputCls} font-mono text-xs`}
            />
          </F>
          <F label={t("Playing career")} hint={t("One or two lines, e.g. 'Played Ranji Trophy for Maharashtra'")}>
            <input name="playing_career" maxLength={300} defaultValue={coach?.playing_career ?? ""} className={inputCls} />
          </F>
          <F label={t("Achievements")} hint={t("One per line: year | achievement | public link (optional)")}>
            <textarea
              name="achievements"
              rows={5}
              defaultValue={achievementsText}
              placeholder={"2023 | Trainee won U-17 state gold | https://…\n2019 | Coached district team to finals"}
              className={`${inputCls} font-mono text-xs`}
            />
          </F>
          <F label={t("Certifications")} hint={t("One per line: certificate | issuer | year")}>
            <textarea
              name="certifications"
              rows={4}
              defaultValue={certText}
              placeholder={"Level 2 Coach | BWF | 2018\nDiploma in Sports Coaching | NIS Patiala | 2012"}
              className={`${inputCls} font-mono text-xs`}
            />
          </F>
        </Group>

        <Group id="contact" title={t("Links and contact")}>
          <Row>
            <F label={t("Website")}>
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
            <p className="font-semibold">{t("Sharing your contact details is your choice")}</p>
            <p className="mt-1 text-ink/80">
              {t("Your email and phone are private by default. Parents can always reach you through the enquiry form without seeing them. Choose for each one whether to share it. You can change or withdraw this at any time, and we record each choice with the date.")}
            </p>
          </div>
          <Row>
            <F label={t("Email")} hint={t("We send enquiry alerts here.")}>
              <input name="contact_email" type="email" defaultValue={contact.email} className={inputCls} />
            </F>
            <F label={t("Share my email")}>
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
            <F label={t("Phone")}>
              <input name="contact_phone" type="tel" maxLength={20} defaultValue={contact.phone} className={inputCls} />
            </F>
            <F label={t("Share my phone")}>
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

      <aside className="grid gap-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl border border-line p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">{t("Live preview: how parents see you in search")}</p>
          <div className="mx-auto mt-4 max-w-[220px] overflow-hidden rounded-2xl border border-line bg-white">
            <div className="relative grid aspect-square place-items-center bg-surface">
              {photo ? (
                <Image src={photo} alt="" fill sizes="220px" className="object-cover" />
              ) : (
                <span className="font-display text-4xl font-semibold text-muted/60">
                  {(preview.name || "?")
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((w) => w[0]!.toUpperCase())
                    .join("")}
                </span>
              )}
            </div>
            <div className="p-3">
              <p className="truncate font-semibold text-ink">{preview.name || "Your name"}</p>
              <p className="truncate text-xs text-muted">
                {sports.find((x) => String(x.id) === preview.sportId)?.name ?? "Sport"} ·{" "}
                {cities.find((x) => String(x.id) === preview.cityId)?.name ?? "City"}
              </p>
              {preview.years && <p className="mt-2 inline-block rounded-full bg-surface px-2 py-0.5 text-[11px]">{preview.years} yrs exp.</p>}
            </div>
          </div>
          {preview.headline && <p className="mt-3 text-center text-sm text-ink/80">&ldquo;{preview.headline}&rdquo;</p>}
          {(preview.feeMin || preview.feeMax) && (
            <p className="mt-1 text-center text-xs text-muted">
              Fees ₹{preview.feeMin || "?"}
              {preview.feeMax ? `–${preview.feeMax}` : "+"} per {preview.feeUnit}
            </p>
          )}
          {(() => {
            const pct = profileStrength(preview.fields);
            const missing = PROFILE_CHECKS.filter((c) => !c.done(preview.fields));
            return (
              <div className="mt-4 border-t border-line pt-4">
                <p className="flex justify-between text-sm">
                  <span className="font-semibold">{t("Profile strength")}</span>
                  <span>{pct}%</span>
                </p>
                <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-surface">
                  <span className="block h-full rounded-full bg-gold transition-all" style={{ width: `${pct}%` }} />
                </span>
                {missing.length > 0 && <p className="mt-2 text-xs text-muted">Next: {missing[0].label.toLowerCase()}.</p>}
              </div>
            );
          })()}
        </div>
        <div className="grid gap-4 rounded-3xl border border-line bg-surface p-6">
          <p className="text-sm">
            Status: <strong>{published ? "Published" : coach ? "Draft" : "Not created"}</strong>
          </p>
          <label className="flex gap-2 text-sm">
            <input type="checkbox" name="featured_opt_in" defaultChecked={coach?.featured_opt_in ?? true} className="mt-0.5" />
            {t("Feature me as Coach of the Day")}
          </label>
          {needsBaseConsent && (
            <div className="grid gap-2 rounded-xl border border-line bg-white p-3">
              <label className="flex gap-2 text-sm">
                <input type="checkbox" name="age_18_plus" required className="mt-0.5" />{t("I am 18 or older.")}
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
              {t("These details are accurate and I agree to publish them on CoachKhoj.")}
            </label>
          )}
          {state && (
            <p role={state.ok ? "status" : "alert"} className={`text-sm font-medium ${state.ok ? "text-ink" : "text-brand-red"}`}>
              {state.message}
            </p>
          )}
          <button name="intent" value="save" disabled={pending || uploading} className="rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold hover:border-ink disabled:opacity-60">
            {pending ? t("Saving…") : t("Save")}
          </button>
          {published ? (
            <button name="intent" value="unpublish" disabled={pending} className="text-sm text-muted underline">
              {t("Unpublish (hide from public)")}
            </button>
          ) : (
            <button name="intent" value="publish" disabled={pending || uploading} className="rounded-xl bg-gold px-5 py-3 text-sm font-semibold hover:bg-gold-deep disabled:opacity-60">
              {t("Publish my profile")}
            </button>
          )}
        </div>
      </aside>
    </form>
  );
}

function Group({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <fieldset id={id} className="grid scroll-mt-32 gap-4 rounded-3xl border border-line p-6">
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
