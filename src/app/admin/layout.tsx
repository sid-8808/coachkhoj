import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/ui";
import { userClient } from "@/lib/supabase/clients";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const sb = await userClient();
  if (!sb) notFound();
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/login?next=/admin/proofs");
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) notFound();
  return <Container className="py-10">{children}</Container>;
}
