import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ButtonLink, Container } from "@/components/ui";
import { userClient } from "@/lib/supabase/clients";

export const metadata: Metadata = { title: "Claim your profile", robots: { index: false, follow: false } };

export default async function ClaimPage({ params }: PageProps<"/[lang]/claim/[token]">) {
  const { token } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(token)) redirect("/");
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect(`/login?next=${encodeURIComponent(`/claim/${token}`)}`);

  const { error } = await sb.rpc("claim_profile", { token });

  return (
    <Container className="py-20">
      <div className="mx-auto max-w-lg rounded-3xl border border-line p-8 text-center">
        {error ? (
          <>
            <h1 className="font-display text-3xl font-semibold">We couldn&apos;t claim this profile</h1>
            <p className="mt-3 text-muted">{error.message}</p>
            <div className="mt-6 flex justify-center gap-2">
              <ButtonLink href="/dashboard">Go to my dashboard</ButtonLink>
              <ButtonLink href="/contact" variant="outline">
                Contact us
              </ButtonLink>
            </div>
          </>
        ) : (
          <>
            <h1 className="font-display text-3xl font-semibold">Your profile is yours</h1>
            <p className="mt-3 text-muted">
              It is still private. Check the details, add a photo, and press Publish when you&apos;re happy.
            </p>
            <div className="mt-6">
              <ButtonLink href="/dashboard/profile">Review my profile</ButtonLink>
            </div>
          </>
        )}
      </div>
    </Container>
  );
}
