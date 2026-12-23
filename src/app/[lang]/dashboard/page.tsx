import Link from "next/link";
import { redirect } from "next/navigation";
import { ShareProfile } from "./ShareProfile";
import { ShareCards } from "./ShareCards";
import { LearningBadge } from "@/components/LearningBadge";
import { ButtonLink } from "@/components/ui";
import { type BadgeTier, currentTier, nextStep, tierInfo } from "@/lib/badges";
import { PROFILE_CHECKS, type ProfileFields, profileStrength } from "@/lib/profile";
import { absoluteUrl } from "@/lib/site";
import { userClient } from "@/lib/supabase/clients";

export const metadata = { title: "Overview" };

type Enquiry = { id: string; name: string; message: string; status: "new" | "replied" | "closed"; created_at: string };

export default async function Overview() {
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect("/login?next=/dashboard");

  const { data: coach } = await sb
    .from("coaches")
    .select(
      "id,slug,full_name,status,featured_opt_in,photo_url,headline,bio,city_id,years_experience,certifications,achievements,fee_min,fee_max,languages,training_modes,learning_badge,sport:sports(name)",
    )
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (!coach) return <Welcome />;

  const [{ data: enquiries }, { count: total }, { data: priv }, { data: resources }, { data: completions }, { data: viewRows }] = await Promise.all([
    sb.from("enquiries").select("id,name,message,status,created_at").eq("coach_id", coach.id).order("created_at", { ascending: false }).limit(4),
    sb.from("enquiries").select("id", { count: "exact", head: true }).eq("coach_id", coach.id),
    sb.from("coach_private").select("email_visibility,phone_visibility,contact_phone").eq("coach_id", coach.id).maybeSingle(),
    sb.from("learning_resources").select("id,topic").eq("active", true),
    sb.from("course_completions").select("resource_id,status"),
    sb.rpc("my_profile_views"),
  ]);
  const views = ((viewRows as { day: string; views: number }[] | null) ?? []).map((r) => r.views);
  const views30 = views.reduce((a, b) => a + b, 0);
  const recent = (enquiries ?? []) as Enquiry[];
  const fresh = recent.filter((e) => e.status === "new").length;
  const { count: newCount } = await sb.from("enquiries").select("id", { count: "exact", head: true }).eq("coach_id", coach.id).eq("status", "new");

  const fields = coach as unknown as ProfileFields;
  const strength = profileStrength(fields);
  const todo = PROFILE_CHECKS.filter((c) => !c.done(fields));
  const live = coach.status === "published";
  const sharing = priv && (priv.email_visibility !== "hidden" || priv.phone_visibility !== "hidden");

  const topic = new Map((resources ?? []).map((r) => [r.id as string, r.topic as string]));
  const approved = (completions ?? []).filter((c) => c.status === "approved").map((c) => topic.get(c.resource_id as string));
  const counts = { total: approved.length, safety: approved.filter((t) => t === "safety").length, sport: approved.filter((t) => t === "sport").length };
  const pendingProofs = (completions ?? []).filter((c) => c.status === "pending").length;
  const tier = (coach.learning_badge as BadgeTier | null) ?? currentTier(counts);
  const next = nextStep(counts);

  const url = absoluteUrl(`/coach/${coach.slug}`);
  const first = coach.full_name.split(" ")[0];
  const sport = (coach.sport as unknown as { name: string } | null)?.name ?? "sports";

  return (
    <div className="grid gap-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Coach dashboard</p>
          <h1 className="mt-2 font-display text-4xl font-semibold">Hi {first}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
            <StatusPill status={coach.status} />
            {live ? "Your profile is live and searchable." : coach.status === "suspended" ? "Hidden from the public. Contact us if this is a mistake." : "Only you can see your profile until you publish it."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {live ? (
            <>
              <Link href={`/coach/${coach.slug}`} className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold hover:border-ink">
                View public profile
              </Link>
              <ShareProfile url={url} text={`I'm on CoachKhoj. See my ${sport.toLowerCase()} coaching profile:`} />
            </>
          ) : (
            <ButtonLink href="/dashboard/profile">{coach.status === "draft" ? "Finish and publish" : "Edit profile"}</ButtonLink>
          )}
        </div>
      </div>

      {/* Stats */}
      <section className="mb-4 flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-line p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Profile views, last 30 days</p>
          <p className="mt-1 font-display text-4xl font-semibold">{views30}</p>
          <p className="mt-1 text-sm text-muted">
            {views30 > 0 ? "People found you on CoachKhoj. Share your profile to get more." : "Share your profile on WhatsApp to get your first views."}
          </p>
        </div>
        <Spark values={views} />
      </section>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat href="/dashboard/enquiries?status=new" label="New enquiries" value={newCount ?? 0} accent={(newCount ?? 0) > 0} />
        <Stat href="/dashboard/enquiries" label="All enquiries" value={total ?? 0} />
        <Stat href="/dashboard/profile" label="Profile strength" value={`${strength}%`} bar={strength} />
        <Stat
          href="/dashboard/learning"
          label="Approved courses"
          value={counts.total}
          note={tier ? `${tierInfo(tier).label} badge` : pendingProofs ? `${pendingProofs} waiting for review` : "3 for a bronze badge"}
        />
      </div>

      {live && (
        <div className="mb-6">
          <ShareCards slug={coach.slug} name={coach.full_name} />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Next steps */}
        <section className="rounded-3xl border border-line p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold">Next steps</h2>
            <span className="text-sm text-muted">
              {PROFILE_CHECKS.length - todo.length} of {PROFILE_CHECKS.length} done
            </span>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {!live && coach.status !== "suspended" && (
              <Step href="/dashboard/profile" title="Publish your profile" tip="Parents can only find you once it's published." strong />
            )}
            {todo.slice(0, 5).map((t) => (
              <Step key={t.key} href="/dashboard/profile" title={t.label} tip={t.tip} />
            ))}
            {!sharing && (
              <Step href="/dashboard/profile#contact" title="Choose how parents reach you" tip="Share your phone or email with people who send an enquiry." />
            )}
            {!coach.featured_opt_in && (
              <Step href="/dashboard/profile" title="Opt in to Coach of the Day" tip="We feature one coach on the home page every day." />
            )}
            {next && <Step href="/dashboard/learning" title={`Earn the ${next.label} badge`} tip={`Still needed: ${next.missing.join(", ")}.`} />}
            {todo.length === 0 && live && sharing && !next && (
              <li className="py-4 text-sm text-muted">Everything is done. Share your profile link to get more enquiries.</li>
            )}
          </ul>
        </section>

        <div className="grid content-start gap-6">
          {/* Recent enquiries */}
          <section className="rounded-3xl border border-line p-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold">Enquiries</h2>
              <Link href="/dashboard/enquiries" className="text-sm font-semibold underline">
                Open inbox
              </Link>
            </div>
            {recent.length ? (
              <ul className="mt-4 grid gap-3">
                {recent.map((e) => (
                  <li key={e.id}>
                    <Link href="/dashboard/enquiries" className="block rounded-2xl border border-line p-3 hover:border-ink">
                      <span className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-semibold">{e.name}</span>
                        {e.status === "new" ? (
                          <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold">New</span>
                        ) : (
                          <span className="text-xs capitalize text-muted">{e.status}</span>
                        )}
                      </span>
                      <span className="mt-1 line-clamp-1 block text-sm text-muted">{e.message}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">
                No enquiries yet. {live ? "Share your profile link on WhatsApp to get the first one." : "Publish your profile so parents can reach you."}
              </p>
            )}
            {fresh > 0 && <p className="mt-3 text-xs text-muted">Reply quickly: parents usually contact two or three coaches.</p>}
          </section>

          {/* Learning */}
          <section className="rounded-3xl border border-line p-6">
            <h2 className="font-display text-2xl font-semibold">Learning</h2>
            <div className="mt-4 flex items-center gap-4">
              {tier ? <LearningBadge tier={tier} size="lg" /> : null}
              <div className="text-sm">
                <p className="font-semibold">{tier ? `${tierInfo(tier).label} badge` : "No badge yet"}</p>
                <p className="text-muted">
                  {counts.total} approved{pendingProofs ? ` · ${pendingProofs} in review` : ""}
                  {next ? ` · next: ${next.label}` : ""}
                </p>
              </div>
            </div>
            <Link href="/dashboard/learning" className="mt-4 inline-block text-sm font-semibold underline">
              Free courses and certificates
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

function Welcome() {
  return (
    <div className="grid gap-8 rounded-3xl bg-ink p-8 text-white sm:p-12 md:grid-cols-[1.4fr_1fr] md:items-center">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Welcome to CoachKhoj</p>
        <h1 className="mt-3 font-display text-4xl font-semibold">Let&apos;s get you found.</h1>
        <ol className="mt-5 space-y-2 text-white/80">
          <li>1. Add your sport, city and experience.</li>
          <li>2. Add a photo and your achievements.</li>
          <li>3. Publish. Parents near you can find and contact you.</li>
        </ol>
        <p className="mt-5 text-sm text-white/60">Free for ever. You control what is public, and you can delete it any time.</p>
      </div>
      <div className="md:text-right">
        <ButtonLink href="/dashboard/profile">Create my profile</ButtonLink>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const s =
    status === "published"
      ? ["Live", "bg-ink text-white"]
      : status === "suspended"
        ? ["Suspended", "bg-brand-red text-white"]
        : ["Draft", "bg-surface text-ink border border-line"];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s[1]}`}>{s[0]}</span>;
}

function Stat({ href, label, value, note, bar, accent }: { href: string; label: string; value: string | number; note?: string; bar?: number; accent?: boolean }) {
  return (
    <Link href={href} className={`rounded-2xl border p-5 hover:border-ink ${accent ? "border-gold bg-gold-soft/50" : "border-line"}`}>
      <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">{label}</span>
      <span className="mt-2 block font-display text-3xl font-semibold text-ink">{value}</span>
      {bar != null && (
        <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-surface">
          <span className="block h-full rounded-full bg-gold" style={{ width: `${bar}%` }} />
        </span>
      )}
      {note && <span className="mt-1 block text-xs text-muted">{note}</span>}
    </Link>
  );
}

function Step({ href, title, tip, strong }: { href: string; title: string; tip: string; strong?: boolean }) {
  return (
    <li>
      <Link href={href} className="group flex items-start gap-3 py-3.5">
        <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${strong ? "border-gold bg-gold" : "border-line"}`} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-ink group-hover:underline">{title}</span>
          <span className="block text-sm text-muted">{tip}</span>
        </span>
        <span aria-hidden="true" className="text-muted group-hover:text-ink">
          →
        </span>
      </Link>
    </li>
  );
}

function Spark({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const max = Math.max(1, ...values);
  const w = 240;
  const h = 48;
  const step = w / (values.length - 1);
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(h - (v / max) * (h - 4) - 2).toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Daily profile views over the last 30 days" className="max-w-full">
      <polyline points={`0,${h} ${pts} ${w},${h}`} fill="#fff6d6" stroke="none" />
      <polyline points={pts} fill="none" stroke="#c99600" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
