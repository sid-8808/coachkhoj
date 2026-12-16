import "server-only";
import { redirect } from "next/navigation";
import { userClient } from "@/lib/supabase/clients";

/** For admin server actions: returns a signed-in admin's client or stops. RLS enforces the same rule in the database. */
export async function requireAdmin() {
  const sb = await userClient();
  if (!sb) redirect("/login?next=/admin");
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/login?next=/admin");
  const { data: ok } = await sb.rpc("is_admin");
  if (!ok) redirect("/");
  return { sb, user: data.user };
}

export const text = (fd: FormData, k: string, max = 500) => {
  const v = String(fd.get(k) ?? "").trim().slice(0, max);
  return v === "" ? null : v;
};
export const num = (fd: FormData, k: string) => {
  const v = String(fd.get(k) ?? "").trim();
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
export const list = (fd: FormData, k: string) =>
  String(fd.get(k) ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
