"use server";

import { revalidatePath } from "@/lib/revalidate";
import { redirect } from "next/navigation";
import { userClient } from "@/lib/supabase/clients";
import { EMPLOYMENT, ORG_TYPES, PAY_UNITS, slugify } from "@/lib/orgs";

type State = { ok: boolean; message: string } | null;
const str = (fd: FormData, k: string, max = 500) => String(fd.get(k) ?? "").trim().slice(0, max);
const int = (fd: FormData, k: string) => {
  const v = str(fd, k, 12).replace(/[,\s]/g, "");
  return v && /^\d+$/.test(v) ? Number(v) : null;
};
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const RESERVED = new Set(["new", "manage"]);

async function signedIn(next: string) {
  const sb = await userClient();
  if (!sb) redirect("/login");
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { sb, user: data.user };
}

/** Create or update an organisation page. New pages and identity changes go to admin review. */
export async function saveOrg(_prev: State, fd: FormData): Promise<State> {
  const id = str(fd, "id", 64);
  const { sb, user } = await signedIn(id ? `/org/manage/${id}` : "/org/new");

  const name = str(fd, "name", 120);
  const org_type = str(fd, "org_type", 20);
  const rep_name = str(fd, "rep_name", 120);
  const rep_role = str(fd, "rep_role", 80);
  const rep_email = str(fd, "rep_email", 200).toLowerCase();
  const website = str(fd, "website_url", 300);
  const proof_path = str(fd, "proof_path", 300) || null;

  if (name.length < 2) return { ok: false, message: "Please enter the organisation's name." };
  if (!ORG_TYPES.some(([k]) => k === org_type)) return { ok: false, message: "Please choose what kind of organisation this is." };
  if (rep_name.length < 2 || rep_role.length < 2) return { ok: false, message: "Please enter your name and your role at the organisation." };
  if (!EMAIL.test(rep_email)) return { ok: false, message: "Please enter a valid official email address." };
  if (website && !/^https?:\/\//i.test(website)) return { ok: false, message: "Website must start with https://" };
  if (proof_path && !proof_path.startsWith(`${user.id}/`)) return { ok: false, message: "Please upload the proof document again." };
  if (!id && !proof_path) return { ok: false, message: "Please upload a document that shows you represent this organisation." };
  if (fd.get("declare") !== "on") return { ok: false, message: "Please confirm you are authorised to represent this organisation." };

  const row = {
    name,
    org_type,
    about: str(fd, "about", 4000) || null,
    city_id: int(fd, "city_id"),
    area: str(fd, "area", 120) || null,
    website_url: website || null,
    logo_url: str(fd, "logo_url", 500) || null,
    founded_year: (() => {
      const y = int(fd, "founded_year");
      return y && y >= 1800 && y <= 2100 ? y : null;
    })(),
    sport_ids: fd.getAll("sport_ids").map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 30),
    rep_name,
    rep_role,
    rep_email,
    rep_phone: str(fd, "rep_phone", 20) || null,
    ...(proof_path ? { proof_path } : {}),
  };

  if (id) {
    const { error } = await sb.from("organisations").update(row).eq("id", id);
    if (error) return { ok: false, message: "Could not save. Please check the details and try again." };
    revalidatePath("/org/manage");
    revalidatePath(`/org/manage/${id}`);
    revalidatePath("/organisations");
    return { ok: true, message: "Saved. If you changed the name, email or proof, the page goes back to CoachKhoj for a quick check." };
  }

  // Unique slug: name, then name-city / name-2, -3…
  const base = slugify(name);
  let slug = RESERVED.has(base) || base.length < 3 ? `${base}-org` : base;
  for (let i = 2; i < 50; i++) {
    const { error } = await sb.from("organisations").insert({ ...row, slug });
    if (!error) break;
    if (error.code !== "23505") return { ok: false, message: "Could not create the page. Please check the details and try again." };
    slug = `${base}-${i}`;
  }
  const { data: created } = await sb.from("organisations").select("id").eq("slug", slug).maybeSingle();
  revalidatePath("/org/manage");
  if (created) redirect(`/org/manage/${created.id}?created=1`);
  return { ok: true, message: "Submitted for verification." };
}

/** Post or edit a job. Only members of a verified organisation can; each post is checked before it shows. */
export async function saveJob(_prev: State, fd: FormData): Promise<State> {
  const org_id = str(fd, "org_id", 64);
  const id = str(fd, "id", 64);
  const { sb } = await signedIn(`/org/manage/${org_id}`);
  const title = str(fd, "title", 120);
  const description = str(fd, "description", 4000);
  const employment = str(fd, "employment", 20);
  const pay_unit = str(fd, "pay_unit", 20);
  const pay_min = int(fd, "pay_min");
  const pay_max = int(fd, "pay_max");
  if (title.length < 4) return { ok: false, message: "Please give the job a title, e.g. 'Cricket coach for U-14 batch'." };
  if (description.length < 30) return { ok: false, message: "Please describe the job in a few lines (at least 30 characters)." };
  if (!EMPLOYMENT.some(([k]) => k === employment)) return { ok: false, message: "Please choose the type of job." };
  if (pay_min != null && pay_max != null && pay_max < pay_min) return { ok: false, message: "Maximum pay must be at least the minimum." };
  if (/\b(registration|security|joining|training)\s+(fee|deposit|charges?)\b/i.test(description))
    return { ok: false, message: "Jobs on CoachKhoj can't ask coaches to pay any fee or deposit." };

  const row = {
    org_id,
    title,
    description,
    employment,
    pay_min,
    pay_max,
    pay_unit: PAY_UNITS.some(([k]) => k === pay_unit) ? pay_unit : "month",
    sport_id: int(fd, "sport_id"),
    city_id: int(fd, "city_id"),
    area: str(fd, "area", 120) || null,
  };
  const { error } = id ? await sb.from("jobs").update(row).eq("id", id) : await sb.from("jobs").insert(row);
  if (error) {
    return {
      ok: false,
      message: /row-level security/i.test(error.message)
        ? "Your organisation must be verified by CoachKhoj before you can post jobs."
        : "Could not save the job. Please check the details.",
    };
  }
  revalidatePath(`/org/manage/${org_id}`);
  return { ok: true, message: "Job sent to CoachKhoj for a quick check. It goes live once approved, usually within a day." };
}

export async function closeJob(fd: FormData) {
  const id = str(fd, "id", 64);
  const org = str(fd, "org_id", 64);
  const { sb } = await signedIn(`/org/manage/${org}`);
  await sb.from("jobs").update({ status: "closed" }).eq("id", id);
  revalidatePath(`/org/manage/${org}`);
  revalidatePath("/jobs");
}

/** Organisation invites a coach (by profile link) or confirms a coach's request. */
export async function inviteCoach(_prev: State, fd: FormData): Promise<State> {
  const org = str(fd, "org_id", 64);
  const { sb } = await signedIn(`/org/manage/${org}`);
  const link = str(fd, "profile", 300);
  const slug = /\/coach\/([a-z0-9-]+)/i.exec(link)?.[1] ?? (/^[a-z0-9-]+$/i.test(link) ? link : "");
  if (!slug) return { ok: false, message: "Paste the coach's CoachKhoj profile link." };
  const { data: coach } = await sb.rpc("public_coach", { p_slug: slug.toLowerCase() });
  const c = coach as { id: string; full_name: string; claimed: boolean } | null;
  if (!c) return { ok: false, message: "We couldn't find that profile." };
  if (!c.claimed) return { ok: false, message: `${c.full_name} hasn't claimed their profile yet, so they can't confirm. Ask them to claim it first.` };
  const role = str(fd, "role", 60) || null;
  const { error } = await sb.from("org_coaches").upsert({ org_id: org, coach_id: c.id, role, org_ok: true }, { onConflict: "org_id,coach_id" });
  if (error) return { ok: false, message: "Could not send the invite." };
  revalidatePath(`/org/manage/${org}`);
  return { ok: true, message: `Invite sent. ${c.full_name} appears on your page once they confirm from their dashboard.` };
}

export async function orgLinkAction(fd: FormData) {
  const org = str(fd, "org_id", 64);
  const coach = str(fd, "coach_id", 64);
  const act = str(fd, "act", 10);
  const { sb } = await signedIn(`/org/manage/${org}`);
  if (act === "remove") await sb.from("org_coaches").delete().eq("org_id", org).eq("coach_id", coach);
  else await sb.from("org_coaches").update({ org_ok: true }).eq("org_id", org).eq("coach_id", coach);
  revalidatePath(`/org/manage/${org}`);
  revalidatePath("/org/[slug]", "page");
}
