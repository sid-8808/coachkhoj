"use server";

import { redirect } from "next/navigation";
import { getAccess, homeFor } from "@/lib/access";

export async function chooseRole(fd: FormData) {
  const a = await getAccess();
  if (!a) redirect("/login");
  const role = fd.get("role") === "coach" ? "coach" : "visitor";
  await a.sb.rpc("choose_role", { p_role: role });
  const next = String(fd.get("next") ?? "");
  const fresh = await getAccess();
  redirect(next.startsWith("/") && !next.startsWith("//") && next !== "/welcome" ? next : homeFor(fresh?.role ?? null, fresh?.modules ?? new Set()));
}
