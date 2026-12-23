/** Bump when the privacy notice changes materially; stored with every consent record. */
export const NOTICE_VERSION = "2026-12-24";

/** What changed in the current notice. Shown to signed-in users until they acknowledge it. */
export const NOTICE_CHANGES = [
  "Parents can now leave a message for coaches who haven't claimed their profile yet. We hold it for 90 days, then delete it.",
  "We count how many times each coach profile is viewed (a daily number only, nothing about who viewed it).",
  "Academies, schools and clubs can create verified pages and post coaching jobs. Verification details stay private; job applications are kept 12 months.",
  "Coach phone numbers and emails are now shown only to signed-in visitors, and we log which contacts each account opens for 30 days to stop copying.",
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
