import "server-only";
import { redirect } from "next/navigation";
import { userClient } from "@/lib/supabase/clients";

export type Role = "visitor" | "coach" | "editor" | "moderator" | "volunteer" | "admin";
export type Module =
  | "coach_dashboard" | "visitor_saved" | "visitor_enquiries" | "visitor_reviews"
  | "content" | "courses" | "national" | "coaches" | "featured" | "proofs" | "reviews" | "jobs" | "inbox" | "settings" | "roles" | "crm" | "crm_own";

/** Admin console modules, in menu order. */
export const ADMIN_MODULES: { module: Module; href: string; label: string; hint: string }[] = [
  { module: "crm", href: "/admin/crm", label: "CRM", hint: "Coach outreach, leads, partners & sponsors, tasks and reports" },
  { module: "crm_own", href: "/admin/crm", label: "CRM: assigned records only", hint: "For volunteers and interns: only contacts and tasks assigned to them" },
  { module: "content", href: "/admin/content", label: "Stories & guides", hint: "Write and publish stories and blog guides" },
  { module: "courses", href: "/admin/courses", label: "Learn courses", hint: "Add and edit free courses" },
  { module: "national", href: "/admin/national", label: "National coaches", hint: "Edit the national coaches page" },
  { module: "coaches", href: "/admin/coaches", label: "Coach profiles", hint: "Verify, suspend or publish coaches" },
  { module: "featured", href: "/admin/featured", label: "Coach of the Day", hint: "Schedule featured coaches" },
  { module: "proofs", href: "/admin/proofs", label: "Certificates", hint: "Approve course certificates" },
  { module: "reviews", href: "/admin/reviews", label: "Reviews", hint: "Approve or reject coach reviews" },
  { module: "jobs", href: "/admin/organisations", label: "Organisations & jobs", hint: "Verify organisations and approve job posts" },
  { module: "inbox", href: "/admin/inbox", label: "Inbox", hint: "Contact messages, nominations, removal requests" },
  { module: "settings", href: "/admin/settings", label: "Site settings", hint: "Home page text and notice bar" },
  { module: "content", href: "/admin/match-analysis", label: "Match analysis", hint: "Premier League and ISL breakdowns for coaches" },
  { module: "content", href: "/admin/instagram", label: "Instagram feed", hint: "Show the latest @coachkhoj posts on the home page" },
  { module: "roles", href: "/admin/roles", label: "Roles & access", hint: "Who can use which part of the site" },
];

/** Areas for members (switchable per role in Roles & access). */
export const MEMBER_MODULES: { module: Module; label: string }[] = [
  { module: "coach_dashboard", label: "Coach dashboard" },
  { module: "visitor_saved", label: "Save coaches" },
  { module: "visitor_enquiries", label: "See my enquiries" },
  { module: "visitor_reviews", label: "Write reviews" },
];

export const ROLE_LABELS: Record<Role, string> = {
  visitor: "Parent / athlete",
  coach: "Coach",
  editor: "Content editor",
  moderator: "Moderator",
  volunteer: "Volunteer / intern",
  admin: "Admin",
};

/** The signed-in person's role and modules, read from the database (which enforces the same rules). */
export async function getAccess() {
  const sb = await userClient();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const [{ data: role }, { data: modules }] = await Promise.all([sb.rpc("my_role"), sb.rpc("my_modules")]);
  return { sb, user: data.user, role: (role as Role | null) ?? null, modules: new Set((modules as Module[] | null) ?? []) };
}

/** Where a person lands after signing in. */
export function homeFor(role: Role | null, modules: Set<Module>) {
  if (!role) return "/welcome";
  if (modules.has("coach_dashboard") && role === "coach") return "/dashboard";
  if (role === "visitor") return "/me";
  if (ADMIN_MODULES.some((m) => modules.has(m.module))) return "/admin";
  return "/";
}

/** For pages and server actions: stops unless the person has this module. */
export async function requireModule(module: Module, next = "/admin") {
  const a = await getAccess();
  if (!a) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!a.modules.has(module)) redirect(a.role ? homeFor(a.role, a.modules) : "/welcome");
  return a;
}
