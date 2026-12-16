import { Suspense } from "react";
import type { Metadata } from "next";
import { RemovalForm } from "@/components/PublicForms";
import { StaticPage } from "@/components/StaticPage";

export const metadata: Metadata = {
  title: "Content policy, corrections and removal",
  description: "How CoachKhoj publishes coach profiles and Coach of the Day stories, and how to request a correction or removal.",
  alternates: { canonical: "/content-policy" },
};

export default function ContentPolicy() {
  return (
    <StaticPage title="Corrections & removal" intro="Consent comes first. Here is how we publish, and how to ask us to fix or remove something.">
      <h2>How profiles are published</h2>
      <ul>
        <li>A coach profile is only public after the coach signs in and presses Publish.</li>
        <li>If we invite a coach we found through a public federation or tournament record, their draft stays private until they claim and publish it.</li>
        <li>Coaches can edit, unpublish or delete their profile at any time from the dashboard.</li>
        <li>Profiles migrated from the original CoachKhoj are marked as such. The coach can claim, correct or remove them using the buttons on the profile or the form below.</li>
      </ul>
      <h2>Coach of the Day</h2>
      <ul>
        <li>Only published coaches who have opted in can be featured.</li>
        <li>Featured stories are built from the coach&apos;s own profile. Coach of the Day can never be bought.</li>
      </ul>
      <h2>Request a correction or removal</h2>
      <p>Use the form below. We act on removal requests within 72 hours and confirm by email.</p>
      <div className="mt-6">
        <Suspense>
          <RemovalForm />
        </Suspense>
      </div>
    </StaticPage>
  );
}
