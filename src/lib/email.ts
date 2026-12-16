import "server-only";

/** Admin alert inbox (override with ADMIN_ALERT_EMAIL in Vercel). */
export const ADMIN_ALERT_EMAIL = process.env.ADMIN_ALERT_EMAIL || "coachkhoj@gmail.com";

/** Whether an email service is configured (Resend). Without it, emails are skipped silently. */
export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

/** Plain-text email via Resend's API. Never throws: a failed email must not break the action that sent it. */
export async function sendEmail(to: string, subject: string, text: string, replyTo?: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from || !to) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text, reply_to: replyTo }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

/** Base URL of the site that is handling this request (so links work before the domain moves). */
export async function requestOrigin() {
  const { headers } = await import("next/headers");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.coachkhoj.com");
}
