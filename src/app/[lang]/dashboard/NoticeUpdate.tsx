import Link from "next/link";
import { NOTICE_CHANGES, NOTICE_VERSION } from "@/lib/consent";
import { acknowledgeNotice } from "./actions";

/** Shown on every dashboard visit until the user acknowledges the current privacy notice. */
export function NoticeUpdate() {
  return (
    <section role="alert" aria-labelledby="notice-update" className="mb-8 rounded-2xl border border-ink/15 bg-surface p-6">
      <h2 id="notice-update" className="font-display text-xl font-semibold text-ink">
        We&rsquo;ve updated our privacy policy
      </h2>
      <p className="mt-1 text-xs text-muted">Version {NOTICE_VERSION}</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink">
        {NOTICE_CHANGES.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <form action={acknowledgeNotice}>
          <button className="rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-ink hover:bg-gold-deep">I&rsquo;ve read it</button>
        </form>
        <Link href="/privacy" className="text-sm font-semibold text-ink underline">
          Read the full policy
        </Link>
        <span className="text-xs text-muted">If you don&rsquo;t agree, you can delete your account from My profile at any time.</span>
      </div>
    </section>
  );
}
