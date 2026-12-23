import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui";
import { userClient } from "@/lib/supabase/clients";
import { NOTICE_VERSION } from "@/lib/consent";
import { NoticeUpdate } from "./NoticeUpdate";
import { getAccess, homeFor } from "@/lib/access";
import { DashboardNav } from "./DashboardNav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: LayoutProps<"/[lang]/dashboard">) {
  const sb = await userClient();
  if (!sb) {
    return (
      <Container className="py-16">
        <p className="rounded-2xl bg-surface p-6">The database is not connected yet. Add the Supabase keys in Vercel to enable coach accounts.</p>
      </Container>
    );
  }
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/login?next=/dashboard");
  const access = await getAccess();
  if (!access?.modules.has("coach_dashboard")) redirect(access?.role ? homeFor(access.role, access.modules) : "/welcome?as=coach&next=/dashboard");
  const { data: seen } = await sb.from("my_consents").select("notice_version").eq("purpose", "terms_privacy").maybeSingle();
  const needsNotice = seen?.notice_version !== NOTICE_VERSION;
  const { data: own } = await sb.from("coaches").select("id").eq("user_id", data.user.id).maybeSingle();
  const { count } = own
    ? await sb.from("enquiries").select("id", { count: "exact", head: true }).eq("coach_id", own.id).eq("status", "new")
    : { count: 0 };
  const newEnquiries = count ?? 0;

  return (
    <Container className="py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <DashboardNav newEnquiries={newEnquiries} />
        <div className="flex items-center gap-3 text-sm text-muted">
          <span className="hidden sm:inline">{data.user.email}</span>
          <form action="/auth/signout" method="post">
            <button className="rounded-xl border border-line px-3 py-2 font-semibold text-ink hover:border-ink">Sign out</button>
          </form>
        </div>
      </div>
      {needsNotice && <NoticeUpdate />}
      {children}
    </Container>
  );
}
