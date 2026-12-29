import { setRole, savePermissions } from "./actions";
import { ConfirmButton, SaveButton } from "../ui";
import {
  MEMBER_MODULES,
  ADMIN_MODULES,
  ROLE_LABELS,
  type Role,
  requireModule,
} from "@/lib/access";

export const metadata = { title: "Roles & access" };

const GRID_ROLES = ["visitor", "coach", "editor", "moderator", "volunteer"] as const;
const GRID_MODULES = [
  ...MEMBER_MODULES,
  ...ADMIN_MODULES.filter((m, i, all) => m.module !== "roles" && all.findIndex((x) => x.module === m.module) === i).map((m) => ({
    module: m.module,
    label: m.label,
  })),
];

const MSG: Record<string, string> = {
  grid: "Access saved. It applies straight away.",
  role: "Role updated. It applies the next time that person loads a page.",
  not_found:
    "No account uses that email yet. Ask them to sign in once, then set their role.",
  self: "You can't remove your own admin role.",
  input: "Enter an email and choose a role.",
  failed: "That didn't work. Please try again.",
};

export default async function RolesPage({
  searchParams,
}: PageProps<"/admin/roles">) {
  const { sb } = await requireModule("roles", "/admin/roles");
  const sp = await searchParams;
  const [{ data: grid }, { data: people }] = await Promise.all([
    sb.from("role_permissions").select("role,module,allowed"),
    sb.rpc("admin_list_roles"),
  ]);
  const on = new Set(
    (grid ?? []).filter((g) => g.allowed).map((g) => `${g.role}:${g.module}`),
  );
  const list =
    (people as { email: string; role: string; updated_at: string }[] | null) ??
    [];
  const note = (sp.saved ?? sp.err) as string | undefined;

  return (
    <div className="grid gap-10">
      <div>
        <h1 className="font-display text-3xl font-semibold">
          Roles &amp; access
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Everyone who signs in has one role. Tick what each role may use.
          Admins can always use everything. The database enforces these
          switches, not just the menus.
        </p>
        {note && MSG[note] && (
          <p
            role="status"
            className={`mt-4 rounded-xl p-3 text-sm ${sp.err ? "bg-brand-red/10 text-brand-red" : "bg-surface"}`}
          >
            {MSG[note]}
          </p>
        )}
      </div>

      <form
        action={savePermissions}
        className="overflow-x-auto rounded-2xl border border-line"
      >
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-surface text-left">
            <tr>
              <th className="p-3 font-semibold">Module</th>
              {GRID_ROLES.map((r) => (
                <th key={r} className="p-3 text-center font-semibold">
                  {ROLE_LABELS[r]}
                </th>
              ))}
              <th className="p-3 text-center font-semibold text-muted">
                Admin
              </th>
            </tr>
          </thead>
          <tbody>
            {GRID_MODULES.map((m, i) => (
              <tr
                key={m.module}
                className={`border-t border-line ${i === MEMBER_MODULES.length ? "border-t-2 border-t-ink/20" : ""}`}
              >
                <td className="p-3">{m.label}</td>
                {GRID_ROLES.map((r) => {
                  // Public roles can never get admin console sections: give staff the Editor or Moderator role instead.
                  const locked =
                    (r === "visitor" || r === "coach") &&
                    i >= MEMBER_MODULES.length;
                  return (
                    <td key={r} className="p-3 text-center">
                      <input
                        type="checkbox"
                        name={`${r}:${m.module}`}
                        disabled={locked}
                        title={
                          locked
                            ? "Admin sections can't be given to public roles. Use Editor or Moderator."
                            : undefined
                        }
                        defaultChecked={!locked && on.has(`${r}:${m.module}`)}
                        aria-label={`${ROLE_LABELS[r]}: ${m.label}`}
                        className="h-4 w-4 accent-ink disabled:opacity-30"
                      />
                    </td>
                  );
                })}
                <td className="p-3 text-center text-muted">✓</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between gap-3 border-t border-line p-3">
          <p className="text-xs text-muted">
            Top rows: member areas. Bottom rows: admin console sections (staff
            roles only, never Parent or Coach).
          </p>
          <SaveButton>Save access</SaveButton>
        </div>
      </form>

      <section>
        <h2 className="font-display text-2xl font-semibold">
          Give someone a role
        </h2>
        <p className="mt-1 text-sm text-muted">
          They need to have signed in once. New sign-ups choose coach or parent
          themselves.
        </p>
        <form action={setRole} className="mt-4 flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm">
            <span className="font-medium">Email</span>
            <input
              name="email"
              type="email"
              required
              className="w-72 rounded-xl border border-line px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-medium">Role</span>
            <select
              name="role"
              className="rounded-xl border border-line px-3 py-2"
            >
              {(
                ["visitor", "coach", "editor", "moderator", "volunteer", "admin"] as Role[]
              ).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </label>
          <ConfirmButton message="Change this person's role?">
            Set role
          </ConfirmButton>
        </form>
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold">People</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full text-sm">
            <thead className="bg-surface text-left">
              <tr>
                <th className="p-3 font-semibold">Email</th>
                <th className="p-3 font-semibold">Role</th>
                <th className="p-3 font-semibold">Since</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.email} className="border-t border-line">
                  <td className="p-3">{p.email}</td>
                  <td className="p-3">
                    {p.role === "none" ? (
                      <span className="text-muted">Not chosen yet</span>
                    ) : (
                      ROLE_LABELS[p.role as Role]
                    )}
                  </td>
                  <td className="p-3 text-muted">
                    {new Date(p.updated_at).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
