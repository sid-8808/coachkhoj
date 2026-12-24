import { T } from "@/components/T";
import { CoachName } from "@/components/CoachName";
import Image from "next/image";
import Link from "next/link";
import { LearningBadge } from "@/components/LearningBadge";
import { SportGlyph } from "@/components/SportArt";
import type { CoachCard as CoachCardType } from "@/lib/data";
import { formatFee } from "@/lib/site";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 sm:px-6 ${className}`}>{children}</div>;
}

export function ButtonLink({
  href,
  children,
  variant = "gold",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "gold" | "outline" | "dark";
  className?: string;
}) {
  const styles = {
    gold: "bg-gold text-ink hover:bg-gold-deep",
    outline: "border border-line bg-white text-ink hover:border-ink",
    dark: "bg-ink text-white hover:bg-black",
  }[variant];
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${styles} ${className}`}
    >
      {children}
    </Link>
  );
}

export function VerifiedBadge({ small = false }: { small?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-gold-soft font-semibold text-ink ${small ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"}`}
      title="Identity and certificates checked by CoachKhoj"
    >
      <svg width={small ? 12 : 14} height={small ? 12 : 14} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#F5B800" />
        <path d="M7 12.5l3.2 3L17 9" stroke="#1A1A1A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </svg>
      <T>Verified</T>
    </span>
  );
}

export function Avatar({ name, src, size = 64 }: { name: string; src: string | null; size?: number }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  if (src) {
    return (
      <Image
        src={src}
        alt={name}
        width={size}
        height={size}
        className="shrink-0 rounded-2xl object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-2xl border border-line bg-surface font-display font-semibold text-ink/60"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </div>
  );
}

export function CoachCard({ coach }: { coach: CoachCardType }) {
  const fee = formatFee(coach.fee_min, coach.fee_max, coach.fee_unit, coach.currency);
  return (
    <Link
      href={`/coach/${coach.slug}`}
      className="group flex gap-4 rounded-2xl border border-line bg-white p-4 transition hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-sm"
    >
      <Avatar name={coach.full_name} src={coach.photo_url} size={72} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-semibold text-ink group-hover:underline"><CoachName en={coach.full_name} local={coach.name_local} /></h3>
          {coach.verified && <VerifiedBadge small />}
        </div>
        <p className="mt-0.5 text-sm text-muted">
          <T>{coach.sport_name}</T>
          {coach.city_name ? ` · ${coach.area ? `${coach.area}, ` : ""}${coach.city_name}` : ""}
        </p>
        {coach.headline && <p className="mt-1 line-clamp-2 text-sm text-ink/80">{coach.headline}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
          {coach.learning_badge && <LearningBadge tier={coach.learning_badge} />}
          {coach.years_experience != null && (
            <span className="rounded-full bg-surface px-2 py-0.5"><T vars={{ n: coach.years_experience }}>{"{n} yrs exp."}</T></span>
          )}
          {fee && <span className="rounded-full bg-surface px-2 py-0.5">{fee}</span>}
          {coach.training_modes.slice(0, 2).map((m) => (
            <span key={m} className="rounded-full bg-surface px-2 py-0.5 capitalize">
              {m}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

/** Tall card for dense grids (5 per row on wide screens). */
export function CoachTile({ coach }: { coach: CoachCardType }) {
  return (
    <Link
      href={`/coach/${coach.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-sm"
    >
      <div className="relative aspect-square w-full bg-surface">
        {coach.photo_url ? (
          <Image
            src={coach.photo_url}
            alt={coach.full_name}
            fill
            sizes="(min-width: 1280px) 220px, (min-width: 768px) 25vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="grid h-full place-items-center" aria-hidden="true">
            <SportGlyph sport={coach.sport_slug} size={72} />
          </div>
        )}
        {coach.verified && (
          <span className="absolute left-2 top-2">
            <VerifiedBadge small />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ink group-hover:underline"><CoachName en={coach.full_name} local={coach.name_local} /></h3>
        <p className="mt-1 truncate text-xs text-muted">
          <T>{coach.sport_name}</T>
          {coach.city_name ? ` · ${coach.city_name}` : ""}
        </p>
        <div className="mt-auto flex flex-wrap gap-1 pt-2 text-xs">
          {coach.learning_badge && <LearningBadge tier={coach.learning_badge} />}
          {coach.years_experience != null && <span className="rounded-full bg-surface px-2 py-0.5"><T vars={{ n: coach.years_experience }}>{"{n} yrs exp."}</T></span>}
        </div>
      </div>
    </Link>
  );
}

export function SectionHeading({ eyebrow, title, intro, as = "h2" }: { eyebrow?: string; title: string; intro?: string; as?: "h1" | "h2" }) {
  const H = as;
  return (
    <div className="mb-8 max-w-2xl">
      {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-muted">{eyebrow}</p>}
      <H className={`font-display font-semibold leading-tight text-ink ${as === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"}`}>{title}</H>
      {intro && <p className="mt-3 text-muted">{intro}</p>}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.href ? (
              <Link href={it.href} className="hover:text-ink hover:underline">
                {it.name}
              </Link>
            ) : (
              <span className="text-ink">{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON-LD must be inline; content is our own structured data.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
      <p className="font-display text-xl font-semibold">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}
