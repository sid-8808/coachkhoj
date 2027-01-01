import type { Metadata } from "next";
import { marked } from "marked";
import { notFound } from "next/navigation";
import { Breadcrumbs, Container, JsonLd } from "@/components/ui";
import { getPost, isTrendingNow } from "@/lib/data";
import { SITE, absoluteUrl } from "@/lib/site";
import { FullTextDivider, VisualSummary, readingMinutes } from "@/components/VisualSummary";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPost(slug, "guide");
  if (!p) return { title: "Not found", robots: { index: false } };
  return {
    title: p.title,
    description: p.excerpt ?? undefined,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: "article", title: p.title, description: p.excerpt ?? undefined, publishedTime: p.published_at ?? undefined, images: p.cover_url ? [p.cover_url] : undefined },
  };
}

export default async function BlogPost({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { slug } = await params;
  const p = await getPost(slug, "guide");
  if (!p) notFound();
  // Posts are written by CoachKhoj admins in Supabase Studio; raw HTML in markdown is not rendered.
  const trendingNow = isTrendingNow(p, Date.parse(new Date().toISOString().slice(0, 10)));
  const html = await marked.parse(p.body_md.replace(/</g, "&lt;"), { async: true });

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
          author: { "@type": "Organization", name: p.author_name },
          publisher: { "@type": "Organization", name: SITE.name, logo: { "@type": "ImageObject", url: absoluteUrl("/logo.png") } },
          mainEntityOfPage: absoluteUrl(`/blog/${p.slug}`),
          image: p.cover_url ?? undefined,
        }}
      />
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Learn", href: "/learn" }, { name: "Guides", href: "/blog" }, { name: p.title }]} />
        {(trendingNow || p.audience !== "all") && (
          <div className="mt-6 flex flex-wrap gap-2 text-xs">
            {trendingNow && <span className="rounded-full bg-brand-red px-2.5 py-0.5 font-bold tracking-wide text-white">TRENDING</span>}
            {p.audience !== "all" && <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-semibold">For {p.audience}</span>}
          </div>
        )}
        <h1 className="mt-6 font-display text-4xl font-semibold leading-tight sm:text-5xl">{p.title}</h1>
        <p className="mt-3 text-sm text-muted">
          {p.author_name}
          {p.published_at && ` · ${new Date(p.published_at).toLocaleDateString("en-IN", { dateStyle: "long" })}`}
        </p>
        {p.visual && (
          <>
            <VisualSummary v={p.visual} minutes={readingMinutes(p.body_md)} />
            <FullTextDivider label="Full guide" />
          </>
        )}
        <article className="prose-ck mt-8" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </Container>
  );
}
