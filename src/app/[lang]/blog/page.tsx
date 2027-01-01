import type { Metadata } from "next";
import Link from "next/link";
import { Container, EmptyState, SectionHeading } from "@/components/ui";
import { LearnTabs } from "@/components/LearnTabs";
import { getPosts, isTrendingNow, type PostAudience } from "@/lib/data";
import { LOCALE_TAGS, getT, toLocale } from "@/lib/i18n";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Guides for coaches and parents",
  description: "Practical, research-backed guides to help coaches improve their coaching and parents support children in sport.",
  alternates: { canonical: "/blog" },
};

const FILTERS = [
  { key: "", label: "All guides" },
  { key: "coaches", label: "For coaches" },
  { key: "parents", label: "For parents" },
  { key: "trending", label: "Trending" },
] as const;

const AUDIENCE: Record<PostAudience, string | null> = { all: null, coaches: "For coaches", parents: "For parents" };

export default async function BlogIndex({ params, searchParams }: PageProps<"/[lang]/blog">) {
  const sp = await searchParams;
  const lang = toLocale((await params).lang);
  const t = getT(lang);
  const f = FILTERS.find((x) => x.key && x.key === sp.for)?.key ?? "";
  const posts = await getPosts(100, "guide", f === "trending" ? { trending: true } : f ? { audience: f } : undefined);
  const now = Date.parse(new Date().toISOString().slice(0, 10)); // day-level, stable within a render

  return (
    <Container className="py-12">
      <LearnTabs active="guides" lang={lang} />
      <SectionHeading as="h1" eyebrow={t("Guides")} title={t("Guides for coaches and parents")} intro={t("Practical, research-backed advice to coach better and to help children enjoy sport.")} />
      <nav aria-label={t("Filter guides")} className="-mt-4 mb-8 flex flex-wrap gap-2">
        {FILTERS.map((x) => (
          <Link
            key={x.key}
            href={x.key ? `/blog?for=${x.key}` : "/blog"}
            aria-current={f === x.key ? "page" : undefined}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${f === x.key ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
          >
            {t(x.label)}
          </Link>
        ))}
      </nav>
      {lang !== "en" && <p className="-mt-4 mb-6 rounded-xl bg-surface px-4 py-3 text-sm text-muted">{t("Guides are in English for now. Translations are on the way.")}</p>}
      {posts.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="rounded-2xl border border-line p-6 hover:border-ink">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {isTrendingNow(p, now) && <span className="rounded-full bg-brand-red px-2.5 py-0.5 font-bold tracking-wide text-white">{t("TRENDING")}</span>}
                {AUDIENCE[p.audience] && <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-semibold">{t(AUDIENCE[p.audience] ?? "")}</span>}
                <span className="text-muted">{p.published_at && new Date(p.published_at).toLocaleDateString(LOCALE_TAGS[lang], { dateStyle: "medium" })}</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold">{p.title}</h2>
              {p.excerpt && <p className="mt-2 text-sm text-muted">{p.excerpt}</p>}
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title={f === "trending" ? t("No trending guides right now") : t("Guides are on their way")} />
      )}
    </Container>
  );
}
