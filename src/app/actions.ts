"use server";

import { sendEmail } from "@/lib/email";

import { after } from "next/server";
import { publicClient, serviceClient, userClient } from "@/lib/supabase/clients";
import { NOTICE_VERSION } from "@/lib/consent";
import { SITE, absoluteUrl } from "@/lib/site";

export type FormState = { ok: boolean; message: string; contact?: { email: string | null; phone: string | null } } | null;

const str = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Bots fill the hidden "website" field or submit in under 3 seconds. */
function isBot(fd: FormData) {
  if (str(fd, "website")) return true;
  const started = Number(fd.get("started_at"));
  return Number.isFinite(started) && Date.now() - started < 3000;
}

export async function sendEnquiry(_prev: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Thanks! Your enquiry has been sent." };
  // Signed-in parents send as themselves, so the enquiry shows in their account and lets them review the coach later.
  const signed = await userClient();
  const { data: who } = signed ? await signed.auth.getUser() : { data: { user: null } };
  const db = who.user ? signed : publicClient();
  if (!db) return { ok: false, message: "Enquiries are not available right now." };

  const coachId = str(fd, "coach_id", 64);
  const name = str(fd, "name", 100);
  const email = str(fd, "email", 200);
  const phone = str(fd, "phone", 20);
  const band = str(fd, "athlete_age_band", 10);
  const message = str(fd, "message", 2000);

  if (name.length < 2) return { ok: false, message: "Please enter your name." };
  if (!EMAIL.test(email)) return { ok: false, message: "Please enter a valid email address." };
  if (message.length < 10) return { ok: false, message: "Please write a short message (at least 10 characters)." };
  if (fd.get("is_adult") !== "on")
    return { ok: false, message: "Enquiries must be sent by an adult. If the athlete is under 18, a parent or guardian should send it." };
  if (fd.get("consent") !== "on") return { ok: false, message: "Please agree to share your details with this coach." };

  const id = crypto.randomUUID();
  const { error } = await db.from("enquiries").insert({
    id,
    coach_id: coachId,
    name,
    email,
    phone: phone || null,
    athlete_age_band: ["under_12", "12_17", "18_plus"].includes(band) ? band : null,
    message,
    sender_is_adult: true,
    notice_version: NOTICE_VERSION,
  });
  if (error) {
    const known = /Too many enquiries|already contacted/i.exec(error.message);
    return { ok: false, message: known ? error.message : "Sorry, we could not send your enquiry. Please try again." };
  }

  // Contact channels the coach agreed to share with people who enquire.
  const { data: shared } = await db.rpc("coach_contact_for_enquiry", { enquiry: id, sender_email: email });
  const contact = (shared as { email: string | null; phone: string | null }[] | null)?.[0];

  // Email the coach after the response is sent (only if email is configured).
  after(async () => {
    const admin = serviceClient();
    if (!admin) return;
    const { data: coach } = await admin.from("coaches").select("full_name,user_id").eq("id", coachId).single();
    if (!coach) return;
    const { data: priv } = await admin.from("coach_private").select("contact_email").eq("coach_id", coachId).maybeSingle();
    let to = priv?.contact_email as string | undefined;
    if (!to && coach.user_id) {
      const { data } = await admin.auth.admin.getUserById(coach.user_id);
      to = data.user?.email ?? undefined;
    }
    if (!to) return;
    await sendEmail(
      to,
      `New enquiry from ${name} on ${SITE.name}`,
      `Hi ${coach.full_name},\n\n${name} sent you an enquiry on ${SITE.name}.\n\n` +
        `Email: ${email}\n${phone ? `Phone: ${phone}\n` : ""}\n${message}\n\n` +
        `Reply to this email to answer ${name} directly, or see all enquiries at ${absoluteUrl("/dashboard/enquiries")}.\n`,
      email,
    );
  });

  if (fd.get("held") === "1") {
    return {
      ok: true,
      message:
        "Message saved. This coach hasn't joined the new CoachKhoj yet, so we'll hold it for up to 90 days. If they claim their profile, they'll see it and can reply to you. Meanwhile, try the other coaches listed below.",
    };
  }

  return {
    ok: true,
    message: who.user
      ? "Your enquiry has been sent. The coach will reply by email or phone. You can see it under My account → My enquiries."
      : "Your enquiry has been sent. The coach will reply to you by email or phone.",
    contact: contact && (contact.email || contact.phone) ? contact : undefined,
  };
}

export async function submitNomination(_prev: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Thank you for your nomination!" };
  const db = publicClient();
  if (!db) return { ok: false, message: "Nominations are not available right now." };
  if (fd.get("consent") !== "on") return { ok: false, message: "Please agree to how we use the details in this form." };
  const coach_name = str(fd, "coach_name", 120);
  const sport = str(fd, "sport", 60);
  if (coach_name.length < 2 || !sport) return { ok: false, message: "Please add the coach's name and sport." };
  const email = str(fd, "nominator_email", 200);
  if (email && !EMAIL.test(email)) return { ok: false, message: "Please enter a valid email or leave it blank." };
  const { error } = await db.from("nominations").insert({
    coach_name,
    sport,
    city: str(fd, "city", 80) || null,
    reason: str(fd, "reason", 1000) || null,
    public_link: str(fd, "public_link", 500) || null,
    nominator_email: email || null,
  });
  if (error) return { ok: false, message: "Sorry, something went wrong. Please try again." };
  return { ok: true, message: "Thank you! We will invite the coach to create their free profile." };
}

export async function submitRemoval(_prev: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Request received." };
  const db = publicClient();
  if (!db) return { ok: false, message: "This form is not available right now." };
  const page_url = str(fd, "page_url", 500);
  const name = str(fd, "name", 120);
  const email = str(fd, "email", 200);
  if (!page_url || !name || !EMAIL.test(email)) return { ok: false, message: "Please fill in the page, your name and a valid email." };
  const { error } = await db.from("removal_requests").insert({ page_url, name, email, reason: str(fd, "reason", 2000) || null });
  if (error) return { ok: false, message: "Sorry, something went wrong. Please try again." };
  after(() => sendEmail(SITE.email, `Removal request: ${page_url}`, `${name} <${email}>\n\n${str(fd, "reason", 2000)}`, email));
  return { ok: true, message: "Request received. We act on removal requests within 72 hours." };
}

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  if (isBot(fd)) return { ok: true, message: "Thanks, we'll be in touch." };
  const db = publicClient();
  if (!db) return { ok: false, message: "This form is not available right now." };
  if (fd.get("consent") !== "on") return { ok: false, message: "Please agree to how we use your details." };
  const name = str(fd, "name", 120);
  const email = str(fd, "email", 200);
  const message = str(fd, "message", 3000);
  if (!name || !EMAIL.test(email) || message.length < 5) return { ok: false, message: "Please fill in all fields." };
  const { error } = await db.from("contact_messages").insert({ name, email, message });
  if (error) return { ok: false, message: "Sorry, something went wrong. Please try again." };
  after(() => sendEmail(SITE.email, `Contact form: ${name}`, message, email));
  return { ok: true, message: "Thanks, we'll be in touch." };
}
