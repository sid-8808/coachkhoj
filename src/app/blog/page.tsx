import type { Metadata } from "next";
import Link from "next/link";
import { Container, EmptyState, SectionHeading } from "@/components/ui";
import { getPosts } from "@/lib/data";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Guides for athletes, parents and coaches",
  description: "Practical guides on choosing a coach, training safely, and building a coaching career.",
  alternates: { canonical: "/blog" },
};

export default async function BlogIndex() {
  const posts = await getPosts(50, "guide");
  return (
    <Container className="py-12">
      <SectionHeading as="h1" eyebrow="Guides" title="The CoachKhoj blog" intro="Practical advice for athletes, parents and coaches." />
      {posts.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="rounded-2xl border border-line p-6 hover:border-ink">
              <p className="text-xs text-muted">{p.published_at && new Date(p.published_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p>
              <h2 className="mt-1 font-display text-2xl font-semibold">{p.title}</h2>
              {p.excerpt && <p className="mt-2 text-sm text-muted">{p.excerpt}</p>}
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="Guides are on their way" />
      )}
    </Container>
  );
}
