"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "@/lib/revalidate";
import { ACTIVITY_KINDS, KINDS, PIPELINES, isPipeline, requireCrm } from "@/lib/crm";

const s = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
const orNull = (v: string) => (v ? v : null);
const UUID = /^[0-9a-f-]{36}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function contactFields(fd: FormData) {
  const kind = s(fd, "kind", 20);
  const value = s(fd, "value_inr", 12).replace(/[^\d]/g, "");
  const follow = s(fd, "next_follow_up", 10);
  return {
    name: s(fd, "name", 160),
    kind: (KINDS as readonly string[]).includes(kind) ? kind : "other",
    organisation: orNull(s(fd, "organisation", 160)),
    role_title: orNull(s(fd, "role_title", 120)),
    email: orNull(s(fd, "email", 200)),
    phone: orNull(s(fd, "phone", 40)),
    city: orNull(s(fd, "city", 80)),
    sport: orNull(s(fd, "sport", 60)),
    website: orNull(s(fd, "website", 300)),
    source: orNull(s(fd, "source", 80)),
    tags: s(fd, "tags", 300).split(",").map((t) => t.trim()).filter(Boolean).slice(0, 10),
    next_follow_up: DATE.test(follow) ? follow : null,
    value_inr: value ? Math.min(Number(value), 2_000_000_000) : null,
    notes: orNull(s(fd, "notes", 4000)),
  };
}

export async function createContact(fd: FormData) {
  const { sb, full, user } = await requireCrm();
  const pipeline = s(fd, "pipeline", 20);
  if (!isPipeline(pipeline)) redirect("/admin/crm/contacts/new?err=input");
  const fields = contactFields(fd);
  if (!fields.name) redirect(`/admin/crm/contacts/new?pipeline=${pipeline}&err=name`);
  const owner = s(fd, "owner_id", 36);
  const { data, error } = await sb
    .from("crm_contacts")
    .insert({ ...fields, pipeline, stage: PIPELINES[pipeline].stages[0], owner_id: full ? (UUID.test(owner) ? owner : null) : user.id })
    .select("id")
    .single();
  if (error || !data) redirect(`/admin/crm/contacts/new?pipeline=${pipeline}&err=save`);
  redirect(`/admin/crm/contacts/${data.id}`);
}

export async function updateContact(fd: FormData) {
  const { sb, full } = await requireCrm();
  const id = s(fd, "id", 36);
  if (!UUID.test(id)) redirect("/admin/crm/contacts");
  const fields = contactFields(fd);
  if (!fields.name) redirect(`/admin/crm/contacts/${id}?err=name`);
  const stage = s(fd, "stage", 30);
  const patch: Record<string, unknown> = { ...fields, stage };
  if (full) {
    const owner = s(fd, "owner_id", 36);
    patch.owner_id = UUID.test(owner) ? owner : null;
  }
  const { error } = await sb.from("crm_contacts").update(patch).eq("id", id);
  revalidatePath("/admin/crm");
  redirect(`/admin/crm/contacts/${id}?${error ? "err=save" : "saved=1"}`);
}

export async function logActivity(fd: FormData) {
  const { sb } = await requireCrm();
  const id = s(fd, "contact_id", 36);
  const kind = s(fd, "kind", 20);
  const body = s(fd, "body", 2000);
  if (!UUID.test(id) || !body || !ACTIVITY_KINDS.some(([k]) => k === kind)) redirect(`/admin/crm/contacts/${id}?err=activity`);
  const { error } = await sb.from("crm_activities").insert({ contact_id: id, kind, body });
  const follow = s(fd, "next_follow_up", 10);
  if (!error && DATE.test(follow)) await sb.from("crm_contacts").update({ next_follow_up: follow }).eq("id", id);
  redirect(`/admin/crm/contacts/${id}?${error ? "err=activity" : "logged=1"}#activity`);
}

export async function addTask(fd: FormData) {
  const { sb, full } = await requireCrm();
  const contact = s(fd, "contact_id", 36);
  const title = s(fd, "title", 200);
  const due = s(fd, "due_on", 10);
  const assignee = s(fd, "assignee", 36);
  const back = s(fd, "back", 200).startsWith("/admin/crm") ? s(fd, "back", 200) : "/admin/crm/tasks";
  if (!title) redirect(back);
  const { data: me } = await sb.auth.getUser();
  await sb.from("crm_tasks").insert({
    contact_id: UUID.test(contact) ? contact : null,
    title,
    due_on: DATE.test(due) ? due : null,
    assignee: full && UUID.test(assignee) ? assignee : me.user?.id,
  });
  redirect(back);
}

export async function toggleTask(fd: FormData) {
  const { sb } = await requireCrm();
  const id = s(fd, "id", 36);
  const back = s(fd, "back", 200).startsWith("/admin/crm") ? s(fd, "back", 200) : "/admin/crm/tasks";
  if (UUID.test(id)) await sb.from("crm_tasks").update({ done: fd.get("done") === "1" }).eq("id", id);
  redirect(back);
}

export async function bulkAssign(fd: FormData) {
  const { sb, full } = await requireCrm();
  if (!full) redirect("/admin/crm");
  const ids = fd.getAll("ids").map(String).filter((x) => UUID.test(x)).slice(0, 200);
  const owner = s(fd, "owner_id", 36);
  const back = s(fd, "back", 300).startsWith("/admin/crm") ? s(fd, "back", 300) : "/admin/crm/contacts";
  if (ids.length) await sb.from("crm_contacts").update({ owner_id: UUID.test(owner) ? owner : null }).in("id", ids);
  redirect(back);
}

export async function deleteContact(fd: FormData) {
  const { sb, full } = await requireCrm();
  if (!full) redirect("/admin/crm");
  const id = s(fd, "id", 36);
  if (UUID.test(id)) await sb.from("crm_contacts").delete().eq("id", id);
  redirect("/admin/crm/contacts?deleted=1");
}
