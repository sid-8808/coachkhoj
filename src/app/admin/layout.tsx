import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/ui";
import { userClient } from "@/lib/supabase/clients";
import { AdminNav } from "./ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const sb = await userClient();
  if (!sb) notFound();
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/login?next=/admin");
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) notFound();
  return (
    <Container className="grid gap-8 py-8 lg:grid-cols-[200px_1fr]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <p className="mb-2 px-3 text-xs font-bold uppercase tracking-[0.18em] text-muted">Admin</p>
        <AdminNav />
        <p className="mt-4 hidden px-3 text-xs text-muted lg:block">Signed in as {data.user.email}</p>
        <form action="/auth/signout" method="post" className="mt-2 px-3">
          <button type="submit" className="text-sm font-semibold underline">
            Log out
          </button>
        </form>
      </aside>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
