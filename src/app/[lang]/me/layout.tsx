import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MeNav } from "./MeNav";
import { deleteAccount } from "../dashboard/actions";
import { Container } from "@/components/ui";
import { getAccess, homeFor } from "@/lib/access";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "My account", template: "%s · CoachKhoj" }, robots: { index: false, follow: false } };

export default async function MeLayout({ children }: LayoutProps<"/[lang]/me">) {
  const a = await getAccess();
  if (!a) redirect("/login?as=visitor&next=/me");
  if (!a.role) redirect("/welcome?as=visitor&next=/me");
  const items = (
    [
      ["/me", "Saved coaches", "visitor_saved"],
      ["/me/enquiries", "My enquiries", "visitor_enquiries"],
      ["/me/reviews", "My reviews", "visitor_reviews"],
    ] as const
  ).filter(([, , m]) => a.modules.has(m));
  if (!items.length) redirect(homeFor(a.role, a.modules));

  return (
    <Container className="py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <MeNav items={items.map(([h, l]) => [h, l] as [string, string])} />
        <div className="flex items-center gap-3 text-sm text-muted">
          <span className="hidden sm:inline">{a.user.email ?? a.user.phone}</span>
          <form action="/auth/signout" method="post">
            <button className="rounded-xl border border-line px-3 py-2 font-semibold text-ink hover:border-ink">Log out</button>
          </form>
        </div>
      </div>
      {children}
      <details className="mt-16 max-w-md border-t border-line pt-6 text-sm">
        <summary className="cursor-pointer font-semibold text-brand-red">Delete my account</summary>
        <form action={deleteAccount} className="mt-3 grid gap-3">
          <p className="text-muted">This permanently deletes your login, saved coaches and reviews. Type DELETE to confirm.</p>
          <input name="confirm" className="rounded-xl border border-line px-3 py-2" aria-label="Type DELETE to confirm" />
          <button className="rounded-xl border border-brand-red px-4 py-2 font-semibold text-brand-red">Delete permanently</button>
        </form>
      </details>
    </Container>
  );
}
