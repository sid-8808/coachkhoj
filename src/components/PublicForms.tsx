"use client";

import { sendEnquiry, submitContact, submitNomination, submitRemoval } from "@/app/[lang]/actions";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ActionForm, Check, Field, inputCls } from "@/components/Forms";

export function EnquiryForm({ coachId, coachName, held = false }: { coachId: string; coachName: string; held?: boolean }) {
  const first = coachName.split(" ")[0];
  return (
    <ActionForm
      action={sendEnquiry}
      submitLabel={held ? `Leave a message for ${first}` : `Send enquiry to ${first}`}
      hidden={{ coach_id: coachId, ...(held ? { held: "1" } : {}) }}
    >
      <Field label="Your name" name="name" required maxLength={100} autoComplete="name" />
      <Field label="Email" name="email" type="email" required maxLength={200} autoComplete="email" />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Phone" name="phone" type="tel" maxLength={20} autoComplete="tel" />
        <label className="grid gap-1.5 text-sm font-medium">
          <span>
            Athlete&apos;s age <span className="font-normal text-muted">(optional)</span>
          </span>
          <select name="athlete_age_band" defaultValue="" className={inputCls}>
            <option value="">Prefer not to say</option>
            <option value="under_12">Under 12</option>
            <option value="12_17">12–17</option>
            <option value="18_plus">18 or older</option>
          </select>
        </label>
      </div>
      <Field
        label="Message"
        name="message"
        textarea
        required
        maxLength={2000}
        placeholder="Tell the coach about the athlete's level, goals and preferred timings."
      />
      <Check name="is_adult">I am 18 or older. If the athlete is under 18, I am their parent or guardian.</Check>
      <Check name="consent">
        {held
          ? `I agree to CoachKhoj keeping my name, email, phone and message for up to 90 days and sharing them with ${first} if they claim this profile, so they can reply. `
          : "I agree to CoachKhoj sending my name, email, phone and message to this coach so they can reply. "}
        See our <Link href="/privacy" className="underline" target="_blank">Privacy Policy</Link>.
      </Check>
      <p className="text-xs text-muted">
        {held
          ? "If the coach doesn't claim their profile within 90 days, we delete your message. Free, no commission."
          : "We keep enquiries for 24 months, then delete them. Free, no commission."}
      </p>
    </ActionForm>
  );
}

export function NominationForm() {
  return (
    <ActionForm action={submitNomination} submitLabel="Submit nomination">
      <Field label="Coach's full name" name="coach_name" required maxLength={120} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Sport" name="sport" required maxLength={60} />
        <Field label="City" name="city" maxLength={80} />
      </div>
      <Field label="Why do they deserve recognition?" name="reason" textarea maxLength={1000} />
      <Field label="Public link (academy site, federation page, news)" name="public_link" type="url" maxLength={500} />
      <Field label="Your email, if we may follow up" name="nominator_email" type="email" maxLength={200} />
      <Check name="consent">
        I agree to CoachKhoj using these details to invite the coach, and my email (if given) to follow up with me. We delete
        nominations after 12 months.
      </Check>
      <p className="text-xs text-muted">We invite the coach first. Nothing is published without their approval.</p>
    </ActionForm>
  );
}

export function RemovalForm() {
  const page = useSearchParams().get("page");
  const prefill = page && page.startsWith("/coach/") ? `https://www.coachkhoj.com${page}` : undefined;
  return (
    <ActionForm action={submitRemoval} submitLabel="Send request">
      <Field label="Page link on CoachKhoj" name="page_url" required maxLength={500} placeholder="https://www.coachkhoj.com/coach/…" defaultValue={prefill} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Your name" name="name" required maxLength={120} />
        <Field label="Email" name="email" type="email" required maxLength={200} />
      </div>
      <Field label="What should we correct or remove?" name="reason" textarea maxLength={2000} />
    </ActionForm>
  );
}

export function ContactForm() {
  const params = useSearchParams();
  const claim = params.get("claim");
  const national = params.get("national");
  const prefill = claim && /^[a-z0-9-]+$/.test(claim)
    ? `I am the coach on https://www.coachkhoj.com/coach/${claim} and I want to claim my profile. You can verify me by: `
    : national
      ? `I am ${national.slice(0, 120)}, listed on the CoachKhoj national coaches page. My question: `
      : undefined;
  return (
    <ActionForm action={submitContact} submitLabel="Send message">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name" name="name" required maxLength={120} />
        <Field label="Email" name="email" type="email" required maxLength={200} />
      </div>
      <Field label="Message" name="message" textarea required maxLength={3000} defaultValue={prefill} />
      <Check name="consent">
        I agree to CoachKhoj using my name and email to reply to this message. We delete messages after 12 months.
      </Check>
    </ActionForm>
  );
}
