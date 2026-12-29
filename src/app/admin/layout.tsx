import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/ui";
import { ADMIN_MODULES, ROLE_LABELS, getAccess } from "@/lib/access";
import { AdminNav } from "./ui";
import "../globals.css";
import { Footer, Header } from "@/components/SiteChrome";
import { I18nProvider } from "@/lib/i18n/client";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const a = await getAccess();
  if (!a) redirect("/login?next=/admin");
  const allowed = ADMIN_MODULES.filter((m, i, all) => a.modules.has(m.module) && all.findIndex((x) => x.href === m.href && a.modules.has(x.module)) === i);
  if (!allowed.length) notFound();
  const data = { user: a.user };
  // Admin is English-only and has its own root layout (the public site lives under /[lang]).
  return (
    <html lang="en-IN" className="h-full">
      <body className="flex min-h-full flex-col">
        <I18nProvider lang="en" dict={{}}>
          <Header lang="en" />
          <main id="main" className="flex-1">
    <Container className="grid gap-8 py-8 lg:grid-cols-[200px_1fr]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <p className="mb-2 px-3 text-xs font-bold uppercase tracking-[0.18em] text-muted">{a.role ? ROLE_LABELS[a.role] : "Admin"}</p>
        <AdminNav items={allowed.map((m) => [m.href, m.label] as [string, string])} />
        <p className="mt-4 hidden px-3 text-xs text-muted lg:block">Signed in as {data.user.email}</p>
        <form action="/auth/signout" method="post" className="mt-2 px-3">
          <button type="submit" className="text-sm font-semibold underline">
            Log out
          </button>
        </form>
      </aside>
      <div className="min-w-0">{children}</div>
    </Container>
          </main>
          <Footer lang="en" />
        </I18nProvider>
      </body>
    </html>
  );
}
