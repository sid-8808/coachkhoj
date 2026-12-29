"use server";

import { revalidatePath } from "@/lib/revalidate";
import { redirect } from "next/navigation";
import { MEMBER_MODULES, requireModule } from "@/lib/access";

const MEMBER = new Set<string>(MEMBER_MODULES.map((m) => m.module));

const ROLES = ["visitor", "coach", "editor", "moderator", "volunteer"] as const;

/** Saves the whole role × module grid from the form's checkboxes. */
export async function savePermissions(fd: FormData) {
  const { sb } = await requireModule("roles", "/admin/roles");
  const { data } = await sb.from("role_permissions").select("role,module,allowed");
  for (const row of data ?? []) {
    const publicRole = row.role === "visitor" || row.role === "coach";
    const want = fd.get(`${row.role}:${row.module}`) === "on" && !(publicRole && !MEMBER.has(row.module));
    if (want !== row.allowed) await sb.from("role_permissions").update({ allowed: want }).eq("role", row.role).eq("module", row.module);
  }
  revalidatePath("/", "layout");
  redirect("/admin/roles?saved=grid");
}

export async function setRole(fd: FormData) {
  const { sb } = await requireModule("roles", "/admin/roles");
  const email = String(fd.get("email") ?? "").trim().slice(0, 200);
  const role = String(fd.get("role") ?? "");
  if (!email || ![...ROLES, "admin"].includes(role)) redirect("/admin/roles?err=input");
  const { data, error } = await sb.rpc("admin_set_role", { p_email: email, p_role: role });
  if (error) redirect("/admin/roles?err=failed");
  if (data === "not_found") redirect("/admin/roles?err=not_found");
  if (data === "self") redirect("/admin/roles?err=self");
  revalidatePath("/admin/roles");
  redirect("/admin/roles?saved=role");
}
