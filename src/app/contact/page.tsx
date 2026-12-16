import { Suspense } from "react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/PublicForms";
import { StaticPage } from "@/components/StaticPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Questions, partnerships or feedback: get in touch with the CoachKhoj team.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <StaticPage title="Contact us" intro={`Questions, partnerships or feedback. Write to us below or at ${SITE.email}.`}>
      <div className="not-prose">
        <Suspense>
          <ContactForm />
        </Suspense>
      </div>
    </StaticPage>
  );
}
