"use server";

import { revalidatePath } from "@/lib/revalidate";
import { requireModule } from "@/lib/access";

const UUID = /^[0-9a-f-]{36}$/i;

export async function decideOrg(fd: FormData) {
  const { sb } = await requireModule("jobs", "/admin/organisations");
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!UUID.test(id) || !["verified", "rejected", "suspended", "pending"].includes(status)) return;
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || null;
  await sb.from("organisations").update({ status, moderation_note: status === "verified" ? null : note }).eq("id", id);
  revalidatePath("/admin/organisations");
  revalidatePath("/organisations");
  revalidatePath("/org/[slug]", "page");
  revalidatePath("/jobs");
}

export async function decideJob(fd: FormData) {
  const { sb } = await requireModule("jobs", "/admin/organisations");
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!UUID.test(id) || !["approved", "rejected", "pending", "closed"].includes(status)) return;
  const note = String(fd.get("note") ?? "").trim().slice(0, 300) || null;
  await sb.from("jobs").update({ status, moderation_note: status === "rejected" ? note : null }).eq("id", id);
  revalidatePath("/admin/organisations");
  revalidatePath("/jobs");
  revalidatePath("/jobs/[id]", "page");
  revalidatePath("/org/[slug]", "page");
}

const url = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim().slice(0, 500);
  return /^https?:\/\//i.test(s) ? s : null;
};
const txt = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max) || null;
const date = (fd: FormData, k: string) => {
  const s = String(fd.get(k) ?? "");
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
};

export async function addVacancy(fd: FormData) {
  const { sb } = await requireModule("jobs", "/admin/organisations");
  const apply_url = url(fd.get("apply_url"));
  const closes_on = date(fd, "closes_on");
  const title = txt(fd, "title", 160);
  const body = txt(fd, "body", 160);
  if (!apply_url || !closes_on || !title || !body) return;
  const posts = Number(fd.get("posts"));
  await sb.from("gov_vacancies").insert({
    kind: fd.get("kind") === "school" ? "school" : "government",
    rolling: fd.get("rolling") === "on",
    title,
    body,
    location: txt(fd, "location", 120),
    sports: txt(fd, "sports", 300),
    posts: Number.isInteger(posts) && posts > 0 ? posts : null,
    pay: txt(fd, "pay", 120),
    opens_on: date(fd, "opens_on"),
    closes_on,
    apply_url,
    source_url: url(fd.get("source_url")),
    note: txt(fd, "note", 300),
  });
  revalidatePath("/admin/organisations");
  revalidatePath("/jobs");
}

export async function deleteVacancy(fd: FormData) {
  const { sb } = await requireModule("jobs", "/admin/organisations");
  const id = String(fd.get("id") ?? "");
  if (UUID.test(id)) await sb.from("gov_vacancies").delete().eq("id", id);
  revalidatePath("/admin/organisations");
  revalidatePath("/jobs");
}
