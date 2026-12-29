import { redirect } from "next/navigation";
import { getAccess, homeFor } from "@/lib/access";

export const PIPELINES = {
  outreach: { label: "Coach outreach", hint: "Get listed coaches to claim their free profile", stages: ["new", "contacted", "interested", "claimed", "not_interested", "unreachable"] },
  lead: { label: "Enquiries & leads", hint: "Website messages and organisations that signed up", stages: ["new", "in_progress", "won", "lost"] },
  partner: { label: "Partners & sponsors", hint: "Academies, federations, schools and sponsors", stages: ["prospect", "in_talks", "agreed", "active", "closed"] },
} as const;
export type Pipeline = keyof typeof PIPELINES;
export const isPipeline = (v: unknown): v is Pipeline => typeof v === "string" && v in PIPELINES;

export const STAGE_LABELS: Record<string, string> = {
  new: "New", contacted: "Contacted", interested: "Interested", claimed: "Claimed", not_interested: "Not interested", unreachable: "Unreachable",
  in_progress: "In progress", won: "Won", lost: "Lost",
  prospect: "Prospect", in_talks: "In talks", agreed: "Agreed", active: "Active partner", closed: "Closed",
};
export const CLOSED_STAGES = new Set(["claimed", "not_interested", "won", "lost", "closed"]);

export const KINDS = ["coach", "parent", "academy", "school", "club", "federation", "sponsor", "company", "other"] as const;
export const KIND_LABELS: Record<string, string> = {
  coach: "Coach", parent: "Parent / athlete", academy: "Academy", school: "School", club: "Club", federation: "Federation / association", sponsor: "Sponsor", company: "Company", other: "Other",
};
export const ACTIVITY_KINDS = [["call", "Call"], ["whatsapp", "WhatsApp"], ["email", "Email"], ["meeting", "Meeting"], ["note", "Note"]] as const;

export type CrmContact = {
  id: string; pipeline: Pipeline; stage: string; kind: string; name: string; organisation: string | null; role_title: string | null;
  email: string | null; phone: string | null; city: string | null; sport: string | null; website: string | null;
  coach_id: string | null; org_id: string | null; source: string | null; tags: string[]; owner_id: string | null;
  next_follow_up: string | null; value_inr: number | null; notes: string | null; created_at: string; updated_at: string; last_activity_at: string | null;
};
export type Staff = { user_id: string; email: string; role: string };

/** CRM pages and actions: `full` = everything; otherwise only records assigned to this person. */
export async function requireCrm(next = "/admin/crm") {
  const a = await getAccess();
  if (!a) redirect(`/login?next=${encodeURIComponent(next)}`);
  const full = a.modules.has("crm");
  if (!full && !a.modules.has("crm_own")) redirect(a.role ? homeFor(a.role, a.modules) : "/welcome");
  return { sb: a.sb, user: a.user, full };
}

export const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
export const fmtDate = (d: string | null) => (d ? new Date(d.length === 10 ? `${d}T00:00:00+05:30` : d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "–");
