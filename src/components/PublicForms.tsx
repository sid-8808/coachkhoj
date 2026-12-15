"use client";

import { sendEnquiry, submitContact, submitNomination, submitRemoval } from "@/app/actions";
import { ActionForm, Field } from "@/components/Forms";

export function EnquiryForm({ coachId, coachName }: { coachId: string; coachName: string }) {
  return (
    <ActionForm action={sendEnquiry} submitLabel={`Send enquiry to ${coachName.split(" ")[0]}`} hidden={{ coach_id: coachId }}>
      <Field label="Your name" name="name" required maxLength={100} autoComplete="name" />
      <Field label="Email" name="email" type="email" required maxLength={200} autoComplete="email" />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Phone" name="phone" type="tel" maxLength={20} autoComplete="tel" />
        <Field label="Athlete age" name="athlete_age" type="number" />
      </div>
      <Field
        label="Message"
        name="message"
        textarea
        required
        maxLength={2000}
        placeholder="Tell the coach about the athlete's level, goals and preferred timings."
      />
      <p className="text-xs text-muted">Your details go only to this coach. Free, no commission.</p>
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
      <p className="text-xs text-muted">We invite the coach first. Nothing is published without their approval.</p>
    </ActionForm>
  );
}

export function RemovalForm() {
  return (
    <ActionForm action={submitRemoval} submitLabel="Send request">
      <Field label="Page link on CoachKhoj" name="page_url" required maxLength={500} placeholder="https://www.coachkhoj.com/coach/…" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Your name" name="name" required maxLength={120} />
        <Field label="Email" name="email" type="email" required maxLength={200} />
      </div>
      <Field label="What should we correct or remove?" name="reason" textarea maxLength={2000} />
    </ActionForm>
  );
}

export function ContactForm() {
  return (
    <ActionForm action={submitContact} submitLabel="Send message">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name" name="name" required maxLength={120} />
        <Field label="Email" name="email" type="email" required maxLength={200} />
      </div>
      <Field label="Message" name="message" textarea required maxLength={3000} />
    </ActionForm>
  );
}
