import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { chooseRole } from "./actions";
import { Container } from "@/components/ui";
import { getAccess, homeFor } from "@/lib/access";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Welcome", robots: { index: false, follow: false } };

export default async function Welcome({ searchParams }: PageProps<"/[lang]/welcome">) {
  const a = await getAccess();
  if (!a) redirect("/login");
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "";
  if (a.role) redirect(next.startsWith("/") && !next.startsWith("//") && next !== "/welcome" ? next : homeFor(a.role, a.modules));
  const pick = sp.as === "coach" ? "coach" : sp.as === "visitor" ? "visitor" : sp.as === "org" ? "org" : null;

  const options = [
    {
      role: "visitor",
      title: "I'm a parent or athlete",
      points: ["Save coaches you like", "See the enquiries you've sent", "Review coaches you contacted"],
    },
    {
      role: "coach",
      title: "I'm a coach",
      points: ["Free public profile", "Enquiries straight to you", "Free courses and learning badges"],
    },
    {
      role: "org",
      title: "I represent an academy, school or club",
      points: ["Verified organisation page", "List the coaches who work with you", "Post coaching jobs, free"],
    },
  ] as const;

  return (
    <Container className="max-w-3xl py-16">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Welcome to CoachKhoj</p>
      <h1 className="mt-2 font-display text-4xl font-semibold">How will you use CoachKhoj?</h1>
      <p className="mt-2 text-muted">Pick one. Searching and contacting coaches stays free for everyone either way.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {options.map((o) => (
          <form key={o.role} action={chooseRole}>
            <input type="hidden" name="role" value={o.role} />
            <input type="hidden" name="next" value={next} />
            <button
              className={`h-full w-full rounded-3xl border-2 p-6 text-left transition hover:border-ink ${pick === o.role ? "border-gold bg-gold-soft/40" : "border-line"}`}
            >
              <span className="block font-display text-2xl font-semibold">{o.title}</span>
              <ul className="mt-3 space-y-1 text-sm text-muted">
                {o.points.map((p) => (
                  <li key={p}>· {p}</li>
                ))}
              </ul>
              <span className="mt-5 inline-block rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white">Continue</span>
            </button>
          </form>
        ))}
      </div>
      <p className="mt-6 text-xs text-muted">Picked the wrong one? Write to us from the Contact page and we&apos;ll switch it.</p>
    </Container>
  );
}
