/** Bump when the privacy notice changes materially; stored with every consent record. */
export const NOTICE_VERSION = "2026-12-15";

export type Visibility = "hidden" | "after_enquiry" | "public";

export const VISIBILITY_LABELS: Record<Visibility, string> = {
  hidden: "Don't share",
  after_enquiry: "Share with people who send me an enquiry",
  public: "Show publicly on my profile",
};

export const GRIEVANCE_OFFICER = {
  name: "Siddharth Patil",
  designation: "Director",
  email: "siddharth.patil@coachkhoj.com",
};
