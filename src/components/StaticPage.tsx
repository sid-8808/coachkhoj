import { Breadcrumbs, Container } from "@/components/ui";

export function StaticPage({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <Container className="py-12">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: title }]} />
        <h1 className="mt-6 font-display text-4xl font-semibold sm:text-5xl">{title}</h1>
        {intro && <p className="mt-4 text-lg text-muted">{intro}</p>}
        <div className="prose-ck mt-8">{children}</div>
      </div>
    </Container>
  );
}
