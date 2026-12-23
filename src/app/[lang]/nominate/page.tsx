import type { Metadata } from "next";
import { NominationForm } from "@/components/PublicForms";
import { StaticPage } from "@/components/StaticPage";

export const metadata: Metadata = {
  title: "Nominate a coach",
  description: "Know a coach who deserves recognition? Nominate them for CoachKhoj and Coach of the Day.",
  alternates: { canonical: "/nominate" },
};

export default function Nominate() {
  return (
    <StaticPage
      title="Nominate a coach"
      intro="Tell us about a coach who builds athletes. We invite them to create a free profile; nothing is published without their approval."
    >
      <div className="not-prose">
        <NominationForm />
      </div>
    </StaticPage>
  );
}
