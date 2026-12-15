import { ButtonLink, Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-display text-7xl font-semibold text-gold">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-muted">The coach may have unpublished their profile, or the link may be wrong.</p>
      <div className="mt-8 flex justify-center gap-3">
        <ButtonLink href="/coaches">Search coaches</ButtonLink>
        <ButtonLink href="/" variant="outline">
          Home
        </ButtonLink>
      </div>
    </Container>
  );
}
