import type { Metadata } from "next";
import Link from "next/link";
import { marked } from "marked";
import { FullTextDivider, VisualSummary, readingMinutes } from "@/components/VisualSummary";
import { notFound } from "next/navigation";
import { StoryCover } from "@/components/StoryCover";
import { Breadcrumbs, Container, JsonLd } from "@/components/ui";
import { getPost, getPosts } from "@/lib/data";
import { SITE, absoluteUrl } from "@/lib/site";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/coach-stories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPost(slug, "story");
  if (!p) return { title: "Not found", robots: { index: false } };
  return {
    title: p.title,
    description: p.excerpt ?? undefined,
    alternates: { canonical: `/coach-stories/${p.slug}` },
    openGraph: { type: "article", title: p.title, description: p.excerpt ?? undefined, publishedTime: p.published_at ?? undefined },
  };
}

export default async function StoryPage({ params }: PageProps<"/[lang]/coach-stories/[slug]">) {
  const { slug } = await params;
  const [p, all] = await Promise.all([getPost(slug, "story"), getPosts(50, "story")]);
  if (!p) notFound();
  const html = await marked.parse(p.body_md.replace(/</g, "&lt;"), { async: true });
  const idx = all.findIndex((s) => s.slug === p.slug);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;

  return (
    <Container className="py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: p.title,
          description: p.excerpt ?? undefined,
          datePublished: p.published_at ?? undefined,
          dateModified: p.updated_at,
          about: p.subject_name ? { "@type": "Person", name: p.subject_name, jobTitle: "Coach" } : undefined,
          author: { "@type": "Organization", name: p.author_name },
          publisher: { "@type": "Organization", name: SITE.name, logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png") } },
          mainEntityOfPage: absoluteUrl(`/coach-stories/${p.slug}`),
        }}
      />
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Coach stories", href: "/coach-stories" }, { name: p.subject_name ?? p.title }]} />
        <div className="relative mt-6 h-52 overflow-hidden rounded-2xl border border-line sm:h-72">
          <StoryCover post={p} sizes="(min-width: 768px) 768px, 100vw" priority />
        </div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-muted">Coach story{p.sport ? ` · ${p.sport.name}` : ""}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold leading-tight sm:text-5xl">{p.title}</h1>
        {p.excerpt && <p className="mt-3 text-lg text-muted">{p.excerpt}</p>}
        {p.visual && (
          <>
            <VisualSummary v={p.visual} minutes={readingMinutes(p.body_md)} fullLabel="full story" />
            <FullTextDivider label="Full story" />
          </>
        )}
        <article className="prose-ck mt-8" dangerouslySetInnerHTML={{ __html: html }} />
        <p className="mt-8 text-xs text-muted">
          Written by CoachKhoj from public sources. Spotted an error? <Link href={`/content-policy?page=/coach-stories/${p.slug}`} className="underline">Tell us</Link>.
        </p>
        {next && (
          <Link href={`/coach-stories/${next.slug}`} className="mt-10 block rounded-2xl border border-line p-6 hover:border-ink">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Next story</p>
            <p className="mt-1 font-display text-2xl font-semibold">{next.title}</p>
          </Link>
        )}
      </div>
    </Container>
  );
}
