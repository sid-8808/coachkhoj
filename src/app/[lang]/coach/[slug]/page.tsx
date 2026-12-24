import { getT, toLocale } from "@/lib/i18n";
import { CoachName } from "@/components/CoachName";
import Image from "next/image";
import { specialtyLabel } from "@/lib/esports";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactReveal } from "./ContactReveal";
import { ViewPing } from "@/components/ViewPing";
import { SaveCoach } from "./SaveCoach";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/PublicForms";
import { LearningBadge } from "@/components/LearningBadge";
import { tierInfo } from "@/lib/badges";
import { Avatar, Breadcrumbs, CoachTile, Container, JsonLd, VerifiedBadge } from "@/components/ui";
import { type Coach, getCoach, getCoachLearning, getApprovedReviews, getEsportsTitles, getClaimStats, getCoachOrgs, getContactAvailability, getSports, isEsports, searchCoaches } from "@/lib/data";
import { SITE, absoluteUrl, formatFee, seoSlug } from "@/lib/site";
import { isIndexableProfile, profileStrength } from "@/lib/profile";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

function describe(c: Coach) {
  const where = c.city ? ` in ${c.area ? `${c.area}, ` : ""}${c.city.name}` : "";
  const exp = c.years_experience != null ? ` with ${c.years_experience} years of experience` : "";
  return `${c.full_name} is a ${c.sport?.name.toLowerCase() ?? "sports"} coach${where}${exp}. ${c.headline ?? ""}`.trim();
}

/** One factual sentence answer engines can quote. Built only from what is on the profile. */
function summary(c: Coach) {
  const first = describe(c).trim();
  const parts = [/[.!?]$/.test(first) ? first : `${first}.`];
  const ach = c.achievements.slice(0, 2).map((a) => a.title).filter(Boolean);
  if (ach.length) parts.push(`Listed achievements include ${ach.join("; ")}.`);
  if (c.certifications.length) parts.push(`${c.certifications.length} certification${c.certifications.length > 1 ? "s" : ""} listed.`);
  if (c.languages.length) parts.push(`Coaches in ${c.languages.join(", ")}.`);
  parts.push(c.claimed ? "Profile managed by the coach on CoachKhoj." : "Profile listed by the coach on the original CoachKhoj and not yet claimed on the new site.");
  return parts.join(" ").replace(/\.\./g, ".");
}

/** Share of the profile that is filled in: shown honestly as "profile completeness". */
const completeness = (c: Coach) => profileStrength(c);

export async function generateMetadata({ params }: PageProps<"/[lang]/coach/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCoach(slug);
  if (!c) return { title: "Coach not found", robots: { index: false } };
  const title = `${c.full_name}, ${c.sport?.name ?? "sports"} coach${c.city ? ` in ${c.city.name}` : ""}`;
  return {
    title,
    description: describe(c).slice(0, 160),
    alternates: { canonical: `/coach/${c.slug}` },
    // Thin imported profiles stay visitable but out of search until the coach adds more.
    robots: isIndexableProfile(c) ? undefined : { index: false, follow: true },
    openGraph: { type: "profile", title, description: describe(c).slice(0, 200), url: absoluteUrl(`/coach/${c.slug}`) },
  };
}

const LABELS: Record<string, string> = {
  private: "Private 1-on-1",
  group: "Group batches",
  online: "Online",
  camp: "Camps",
  kids: "Kids (5–12)",
  teens: "Teens (13–17)",
  adults: "Adults",
  pro: "Competitive athletes",
};

export default async function CoachPage({ params }: PageProps<"/[lang]/coach/[slug]">) {
  const { slug, lang: rawLang } = await params;
  const t = getT(toLocale(rawLang));
  const [c, sports] = await Promise.all([getCoach(slug), getSports()]);
  if (!c || !c.sport) notFound();
  const esports = isEsports(c.sport);
  const [publicContact, courses, nearby, titleList, orgs, claimStats] = await Promise.all([
    getContactAvailability(c.id),
    getCoachLearning(c.id),
    searchCoaches({ sport: c.sport.slug, city: esports ? undefined : c.city?.slug, limit: 6 }),
    esports ? getEsportsTitles() : Promise.resolve([]),
    getCoachOrgs(c.id),
    c.claimed ? Promise.resolve({ views: 0, waiting: 0 }) : getClaimStats(c.id),
  ]);
  const more = nearby.coaches.filter((x) => x.id !== c.id).slice(0, 5);
  const reviews = await getApprovedReviews(c.id);
  const avg = reviews.length ? reviews.reduce((t, r) => t + r.rating, 0) / reviews.length : 0;
  const unclaimed = c.imported && !c.claimed;

  const fee = formatFee(c.fee_min, c.fee_max, c.fee_unit, c.currency);
  const pct = completeness(c);
  const otherSports = sports.filter((s) => c.other_sport_ids.includes(s.id));
  const links = [
    [c.website_url, "Website"],
    [c.instagram_url, "Instagram"],
    [c.youtube_url, "YouTube"],
    [c.linkedin_url, "LinkedIn"],
  ].filter((l): l is [string, string] => Boolean(l[0]));

  return (
    <Container className="py-10">
      <ViewPing coachId={c.id} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Person",
            name: c.full_name,
            url: absoluteUrl(`/coach/${c.slug}`),
            image: c.photo_url ?? undefined,
            jobTitle: `${c.sport?.name ?? "Sports"} Coach`,
            description: describe(c),
            knowsAbout: [c.sport?.name, ...otherSports.map((s) => s.name)].filter(Boolean),
            knowsLanguage: c.languages.length ? c.languages : undefined,
            address: c.city
              ? { "@type": "PostalAddress", addressLocality: c.city.name, addressRegion: c.city.state ?? undefined, addressCountry: c.city.country }
              : undefined,
            hasCredential: c.certifications.map((x) => ({
              "@type": "EducationalOccupationalCredential",
              name: x.title,
              recognizedBy: x.issuer ? { "@type": "Organization", name: x.issuer } : undefined,
            })),
            award: c.achievements.map((a) => (a.year ? `${a.year}: ${a.title}` : a.title)),
            sameAs: links.map(([u]) => u),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
              ...(c.sport
                ? [{ "@type": "ListItem", position: 2, name: `${c.sport.name} coaches`, item: absoluteUrl(`/${seoSlug(c.sport.slug, esports ? undefined : c.city?.slug)}`) }]
                : []),
              { "@type": "ListItem", position: 3, name: c.full_name, item: absoluteUrl(`/coach/${c.slug}`) },
            ],
          },
        ]}
      />
      <Breadcrumbs
        items={[
          { name: "Home", href: "/" },
          ...(c.sport ? [{ name: `${c.sport.name} coaches${c.city && !esports ? ` in ${c.city.name}` : ""}`, href: `/${seoSlug(c.sport.slug, esports ? undefined : c.city?.slug)}` }] : []),
          { name: c.full_name },
        ]}
      />

      {unclaimed && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4 text-sm">
          <p>
            <strong>{t("Is this you, {name}?", { name: c.full_name.split(" ")[0] })}</strong>{" "}
            {claimStats.waiting > 0 || claimStats.views > 0 ? (
              <>
                {claimStats.waiting > 0 && (
                  <span className="font-semibold text-brand-red">
                    {claimStats.waiting === 1 ? t("1 parent left you a message.") : t("{n} parents left you a message.", { n: claimStats.waiting })}{" "}
                  </span>
                )}
                {claimStats.views > 0 && (
                  <>{claimStats.views === 1 ? t("Your profile was viewed once in the last 30 days.") : t("Your profile was viewed {n} times in the last 30 days.", { n: claimStats.views })} </>
                )}
                {t("Claim it free to reply and keep it up to date.")}
              </>
            ) : (
              <>{t("This profile came from the original CoachKhoj. Claim it free to receive enquiries and keep it up to date.")}</>
            )}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Link href={`/contact?claim=${c.slug}`} className="whitespace-nowrap rounded-xl bg-gold px-4 py-2.5 text-center font-semibold hover:bg-gold-deep">
              {t("Claim this profile")}
            </Link>
            <Link href={`/content-policy?page=/coach/${c.slug}`} className="whitespace-nowrap rounded-xl border border-line bg-white px-4 py-2.5 text-center font-semibold hover:border-ink">
              {t("Correct or remove")}
            </Link>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          {/* Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
            <Avatar name={c.full_name} src={c.photo_url} size={128} />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-3xl font-semibold sm:text-4xl">
                  <CoachName en={c.full_name} local={c.name_local} withEnglish />
                </h1>
                {c.verified && <VerifiedBadge />}
                {c.learning_badge && c.learning_badge_code && (
                  <Link href={`/verify/${c.learning_badge_code}`} aria-label={t("Check this learning badge")}>
                    <LearningBadge tier={c.learning_badge} />
                  </Link>
                )}
              </div>
              <p className="mt-1 text-muted">
                {c.sport?.name} coach
                {c.city ? ` · ${c.area ? `${c.area}, ` : ""}${c.city.name}${c.city.state ? `, ${c.city.state}` : ""}` : ""}
              </p>
              {c.headline && <p className="mt-3 text-lg text-ink/85">{c.headline}</p>}
              {esports && (c.esports_titles?.length ?? 0) > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5 text-sm">
                  {(c.esports_titles ?? []).map((t) => (
                    <li key={t} className="rounded-md bg-ink px-2.5 py-1 font-semibold text-white">
                      <span className="text-gold">{titleList.find((x) => x.slug === t)?.name ?? t}</span>
                      {c.esports_ranks?.[t] ? ` · ${c.esports_ranks[t]}` : ""}
                    </li>
                  ))}
                </ul>
              )}
              {esports && (c.esports_specialties?.length ?? 0) > 0 && (
                <p className="mt-2 text-sm text-muted">
                  {t("Specialises in {list}", { list: (c.esports_specialties ?? []).map(specialtyLabel).join(", ") })}
                  {c.hours_coached != null ? ` · ${c.hours_coached}h coached` : ""}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                {c.years_experience != null && <Chip>{t("{n} years coaching", { n: c.years_experience })}</Chip>}
                {fee && <Chip>{fee}</Chip>}
                {c.languages.length > 0 && <Chip>{c.languages.join(" · ")}</Chip>}
                {reviews.length > 0 && (
                  <a href="#reviews" className="rounded-full border border-line bg-white px-3 py-1 hover:border-ink">
                    <span className="text-gold-deep">★</span> {avg.toFixed(1)} · {reviews.length} review{reviews.length === 1 ? "" : "s"}
                  </a>
                )}
              </div>
              <div className="mt-4">
                <SaveCoach coachId={c.id} slug={c.slug} />
              </div>
            </div>
            <div className="hidden sm:block">
              <CompletenessRing pct={pct} />
            </div>
          </div>

          <p className="mt-8 rounded-2xl bg-surface p-4 text-sm text-ink/85">
            <span className="font-semibold">At a glance: </span>
            {summary(c)}
          </p>

          {c.bio && (
            <Section title={t("About")}>
              <div className="space-y-3 whitespace-pre-line text-ink/85">{c.bio}</div>
            </Section>
          )}

          {orgs.length > 0 && (
            <Section title={t("On CoachKhoj with")}>
              <ul className="flex flex-wrap gap-2">
                {orgs.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/org/${o.slug}`} className="flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-4 text-sm font-semibold hover:border-ink">
                      <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-surface text-xs">
                        {o.logo_url ? <Image src={o.logo_url} alt="" width={28} height={28} className="h-7 w-7 object-cover" /> : o.name[0]}
                      </span>
                      {o.name}
                      {o.role ? <span className="font-normal text-muted">· {o.role}</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {(c.academies?.length ?? 0) > 0 && (
            <Section title={t("Where they coach")}>
              <ul className="grid gap-2 sm:grid-cols-2">
                {c.academies!.map((a, i) => (
                  <li key={`${a.name}-${i}`} className="rounded-xl border border-line p-3 text-sm">
                    <p className="font-semibold">
                      {a.url ? (
                        <a href={a.url} target="_blank" rel="nofollow ugc noopener" className="hover:underline">
                          {a.name}
                        </a>
                      ) : (
                        a.name
                      )}
                    </p>
                    <p className="text-muted">{[a.role, a.area, a.city].filter(Boolean).join(" · ")}</p>
                    {a.source_url && (
                      <a href={a.source_url} target="_blank" rel="nofollow ugc noopener" className="text-xs text-muted underline">
                        Source
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {c.playing_career && (
            <Section title={t("Playing career")}>
              <p className="text-ink/85">{c.playing_career}</p>
            </Section>
          )}

          {c.achievements.length > 0 && (
            <Section title={t("Achievements")}>
              <ol className="relative ml-1.5 border-l-2 border-line">
                {c.achievements.map((a, i) => (
                  <li key={`${a.title}-${i}`} className="relative pb-5 pl-6">
                    <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-[3px] border-gold bg-white" />
                    {a.year && <p className="text-xs font-bold tracking-wide text-muted">{a.year}</p>}
                    <p className="font-medium">{a.title}</p>
                    {a.source_url && (
                      <a href={a.source_url} target="_blank" rel="nofollow ugc noopener" className="text-xs text-muted underline">
                        Source
                      </a>
                    )}
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {c.certifications.length > 0 && (
            <Section title={t("Certifications")}>
              <ul className="grid gap-2 sm:grid-cols-2">
                {c.certifications.map((x, i) => (
                  <li key={`${x.title}-${i}`} className="rounded-xl border border-line p-3 text-sm">
                    {(() => {
                      const t = cleanCert(x.title);
                      return (
                        <>
                          <p className="font-semibold">{t.title}</p>
                          <p className="text-muted">{[x.issuer, x.year ?? t.year].filter(Boolean).join(" · ")}</p>
                        </>
                      );
                    })()}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {courses.length > 0 && (
            <Section title={t("Courses completed")}>
              <p className="-mt-2 mb-3 text-sm text-muted">
                Free courses from the{" "}
                <Link href="/learn" className="underline">
                  CoachKhoj Learn page
                </Link>
                . A CoachKhoj reviewer checked each certificate.
                {c.learning_badge && c.learning_badge_code && (
                  <>
                    {" "}
                    <Link href={`/verify/${c.learning_badge_code}`} className="underline">
                      Check the {tierInfo(c.learning_badge).label} badge
                    </Link>
                    .
                  </>
                )}
              </p>
              {c.learning_badge && (
                <div className="mb-4">
                  <LearningBadge tier={c.learning_badge} size="lg" />
                </div>
              )}
              <ul className="grid gap-2 sm:grid-cols-2">
                {courses.map((x) => (
                  <li key={x.title} className="rounded-xl border border-line p-3 text-sm">
                    <p className="font-semibold">
                      <a href={x.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {x.title}
                      </a>
                    </p>
                    <p className="text-muted">
                      {[x.provider, x.sport_name, new Date(x.completed_on).toLocaleDateString("en-IN", { month: "short", year: "numeric" })]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {(c.training_modes.length > 0 || c.age_groups.length > 0 || otherSports.length > 0 || fee) && (
          <Section title={t("Training details")}>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {c.training_modes.length > 0 && <Detail term={t("Formats")} value={c.training_modes.map((m) => t(LABELS[m] ?? m)).join(", ")} />}
              {c.age_groups.length > 0 && <Detail term={t("Coaches")} value={c.age_groups.map((m) => t(LABELS[m] ?? m)).join(", ")} />}
              {otherSports.length > 0 && <Detail term={t("Also coaches")} value={otherSports.map((s) => t(s.name)).join(", ")} />}
              {fee && <Detail term={t("Fees")} value={t("{fee} (confirm with the coach)", { fee })} />}
            </dl>
          </Section>
          )}

          {links.length > 0 && (
            <Section title={t("Find them online")}>
              <ul className="flex flex-wrap gap-2 text-sm">
                {links.map(([u, l]) => (
                  <li key={u}>
                    <a href={u} target="_blank" rel="nofollow ugc noopener" className="block rounded-full border border-line px-3.5 py-1.5 hover:border-ink">
                      {l} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <section id="reviews" className="mt-10 scroll-mt-28">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold">Reviews</h2>
              {!unclaimed && (
                <Link href={`/me/reviews/new?coach=${c.slug}`} className="text-sm font-semibold underline">
                  Contacted {c.full_name.split(" ")[0]}? Write a review
                </Link>
              )}
            </div>
            {reviews.length ? (
              <>
                <p className="mt-2 text-sm text-muted">
                  <span className="text-gold-deep">★</span> {avg.toFixed(1)} out of 5 from {reviews.length} parent{reviews.length === 1 ? "" : "s"} and athlete
                  {reviews.length === 1 ? "" : "s"} who contacted this coach through CoachKhoj. Every review is checked before it appears.
                </p>
                <ul className="mt-4 grid gap-3">
                  {reviews.map((r) => (
                    <li key={r.id} className="rounded-2xl border border-line p-4">
                      <p className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-semibold">{r.display_name}</span>
                        <span className="text-gold-deep" aria-label={`${r.rating} out of 5`}>
                          {"★".repeat(r.rating)}
                          <span className="text-line">{"★".repeat(5 - r.rating)}</span>
                        </span>
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm text-ink/85">{r.body}</p>
                      <p className="mt-2 text-xs text-muted">{new Date(r.created_at).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted">No reviews yet. Only people who contacted this coach through CoachKhoj can review them.</p>
            )}
          </section>

          <p className="mt-10 text-xs text-muted">
            {unclaimed
              ? "Profile details as listed by the coach on the original CoachKhoj. "
              : `Profile published by the coach${c.published_at ? ` on ${new Date(c.published_at).toLocaleDateString("en-IN")}` : ""}. `}
            Is something wrong on this page? <Link href="/content-policy" className="underline">Request a correction</Link>.
          </p>
        </div>

        {/* Enquiry */}
        <aside id="contact" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-line bg-surface p-6">
            <h2 className="font-display text-2xl font-semibold">Contact {c.full_name.split(" ")[0]}</h2>
            {unclaimed ? (
              <p className="mt-2 text-sm text-muted">
                {c.full_name.split(" ")[0]} hasn&apos;t joined the new CoachKhoj yet. Leave a message and we&apos;ll hold it for 90
                days: if they claim their profile, they&apos;ll see it and can reply. If you know them, tell them.
              </p>
            ) : null}
            {unclaimed ? (
              <div className="mt-5 space-y-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Your coaching profile is on CoachKhoj. Claim it for free: ${absoluteUrl(`/coach/${c.slug}`)}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl bg-gold px-4 py-2.5 text-center text-sm font-semibold text-ink hover:bg-gold-deep"
                >
                  Tell {c.full_name.split(" ")[0]} on WhatsApp
                </a>
                <Link
                  href={`/${seoSlug(c.sport.slug, esports ? undefined : c.city?.slug)}`}
                  className="block rounded-xl border border-ink px-4 py-2.5 text-center text-sm font-semibold text-ink hover:bg-ink hover:text-white"
                >
                  See other {c.sport.name.toLowerCase()} coaches{c.city ? ` in ${c.city.name}` : ""}
                </Link>
              </div>
            ) : (
              <p className="mb-5 mt-1 text-sm text-muted">Ask about batches, timings and a trial session.</p>
            )}
            {publicContact && (
              <div className="mb-5 rounded-2xl bg-white p-4 text-sm">
                <p className="font-semibold">Contact directly</p>
                <ContactReveal coachId={c.id} slug={c.slug} hasPhone={publicContact.phone} hasEmail={publicContact.email} />
                <p className="mt-2 text-xs text-muted">Shared by the coach with signed-in visitors. Or send an enquiry below.</p>
              </div>
            )}
            {unclaimed ? (
              <div className="mt-5">
                <EnquiryForm coachId={c.id} coachName={c.full_name} held />
              </div>
            ) : (
              <EnquiryForm coachId={c.id} coachName={c.full_name} />
            )}
          </div>
          <p className="mt-4 text-center text-xs text-muted">
            {c.full_name} is an independent coach. {SITE.name} is a free listing portal: we don&apos;t run, book or charge for their
            sessions. Fees, schedules and safety are agreed directly with the coach.
          </p>
        </aside>
      </div>

      {/* Phones: the contact box sits below the profile, so keep a way to reach it in view. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 p-3 backdrop-blur lg:hidden">
        <a
          href="#contact"
          className="block rounded-xl bg-gold px-4 py-3 text-center text-sm font-semibold text-ink hover:bg-gold-deep"
        >
          {unclaimed ? `How to reach ${c.full_name.split(" ")[0]}` : `Contact ${c.full_name.split(" ")[0]}`}
        </a>
      </div>
      <div className="h-16 lg:hidden" aria-hidden="true" />

      {more.length > 0 && (
        <section className="mt-16 border-t border-line pt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold">
              More {c.sport.name.toLowerCase()} coaches{c.city && !esports ? ` in ${c.city.name}` : ""}
            </h2>
            <Link href={`/${seoSlug(c.sport.slug, esports ? undefined : c.city?.slug)}`} className="text-sm font-semibold underline decoration-gold decoration-2 underline-offset-4">
              See all
            </Link>
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {more.map((x) => (
              <li key={x.id}>
                <CoachTile coach={x} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-line bg-white px-3 py-1">{children}</span>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 font-display text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Detail({ term, value }: { term: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{term}</dt>
      <dd className="mt-1">{value}</dd>
    </div>
  );
}

function CompletenessRing({ pct }: { pct: number }) {
  const r = 30;
  const len = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-3 sm:flex-col sm:text-center" title="How complete this coach's profile is">
      <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={`Profile ${pct}% complete`}>
        <circle cx="38" cy="38" r={r} fill="none" stroke="#EBEBEB" strokeWidth="7" />
        <circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          stroke="#F5B800"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - pct / 100)}
          transform="rotate(-90 38 38)"
        />
        <text x="38" y="44" textAnchor="middle" fontSize="17" fontWeight="700" fill="#1A1A1A">
          {pct}%
        </text>
      </svg>
      <span className="text-xs text-muted">Profile complete</span>
    </div>
  );
}

/** Tidies certificates copied from the old site, e.g. "Courses : Certificate Topic : Management Passing year : 2006". */
function cleanCert(raw: string): { title: string; year: string | null } {
  const year = raw.match(/Passing year\s*:\s*(\d{4})/i)?.[1] ?? null;
  const title =
    raw
      .replace(/Passing year\s*:\s*\d{4}/i, "")
      .replace(/^\s*Courses?\s*:\s*/i, "")
      .replace(/Certificate Topic\s*:\s*/i, "")
      .replace(/\s*:\s*$/, "")
      .trim() || raw;
  return { title: title === "Others" ? "Coaching certificate" : title, year };
}
