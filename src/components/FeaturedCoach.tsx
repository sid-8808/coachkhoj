import Link from "next/link";
import type { Coach } from "@/lib/data";
import { Avatar, VerifiedBadge } from "@/components/ui";
import { CoachName } from "@/components/CoachName";

export function FeaturedCoach({ coach, date, story }: { coach: Coach; date: string; story?: string | null }) {
  const nice = new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const top = coach.achievements.slice(0, 3);
  return (
    <article className="grid gap-6 overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-white via-white to-gold-soft p-6 sm:p-8 md:grid-cols-[auto_1fr]">
      <Avatar name={coach.full_name} src={coach.photo_url} size={148} />
      <div>
        <p className="inline-flex items-center gap-2 rounded-full bg-gold-soft px-3 py-1 text-xs font-bold uppercase tracking-[0.14em]">
          <span className="h-2 w-2 rounded-full bg-gold" /> Coach of the Day · {nice}
        </p>
        <h3 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
          <Link href={`/coach/${coach.slug}`} className="hover:underline">
            <CoachName en={coach.full_name} local={coach.name_local} />
          </Link>
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
          <span>{coach.sport?.name}</span>
          {coach.city && <span>· {coach.city.name}</span>}
          {coach.years_experience != null && <span>· {coach.years_experience} years coaching</span>}
          {coach.verified && <VerifiedBadge small />}
        </div>
        {story ? (
          <p className="mt-4 max-w-2xl text-ink/85">{story.slice(0, 280)}{story.length > 280 ? "…" : ""}</p>
        ) : (
          coach.headline && <p className="mt-4 max-w-2xl text-ink/85">{coach.headline}</p>
        )}
        {top.length > 0 && (
          <ul className="mt-4 space-y-1.5 text-sm">
            {top.map((a) => (
              <li key={a.title} className="flex gap-2">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full border-2 border-gold" />
                <span>
                  {a.year && <strong>{a.year}: </strong>}
                  {a.title}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href={`/coach/${coach.slug}`} className="rounded-xl bg-gold px-5 py-3 text-sm font-semibold hover:bg-gold-deep">
            Read their profile
          </Link>
          <Link href="/nominate" className="rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold hover:border-ink">
            Nominate a coach
          </Link>
        </div>
      </div>
    </article>
  );
}
