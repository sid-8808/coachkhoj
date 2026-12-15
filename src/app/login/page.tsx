import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Coach login",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-md rounded-3xl border border-line p-8">
        <h1 className="font-display text-3xl font-semibold">Coach login</h1>
        <p className="mt-2 text-sm text-muted">
          New or returning, enter your email and we&apos;ll send you a sign-in link. No password needed.
        </p>
        <div className="mt-6">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </Container>
  );
}
