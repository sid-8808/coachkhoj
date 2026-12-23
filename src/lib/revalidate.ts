import { revalidatePath as nextRevalidate } from "next/cache";
import { LOCALES } from "@/lib/i18n/config";

/**
 * Same as next/cache revalidatePath, for pages that live under /[lang].
 * Admin and API paths, and the whole-site layout refresh, pass straight through.
 */
export function revalidatePath(path: string, type?: "page" | "layout") {
  if (path.startsWith("/admin") || path.startsWith("/api") || (path === "/" && type === "layout")) return nextRevalidate(path, type);
  if (path.includes("[")) return nextRevalidate(`/[lang]${path === "/" ? "" : path}`, type);
  for (const l of LOCALES) nextRevalidate(`/${l}${path === "/" ? "" : path}`, type);
}
