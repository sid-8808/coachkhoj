/** Bump when the privacy notice changes materially; stored with every consent record. */
export const NOTICE_VERSION = "2026-12-17";

/** What changed in the current notice. Shown to signed-in users until they acknowledge it. */
export const NOTICE_CHANGES = [
  "CoachKhoj is now run by Kridati Sports Foundation (a Section 8 non-profit company), which is the Data Fiduciary for your data.",
  "Nothing else about how we collect, use or share your data has changed. Your contact-sharing choices stay exactly as you set them.",
];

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
