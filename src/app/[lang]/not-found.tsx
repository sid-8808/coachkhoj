import { ButtonLink, Container } from "@/components/ui";
import { T } from "@/components/T";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-display text-7xl font-semibold text-gold">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold"><T>{"We couldn't find that page"}</T></h1>
      <p className="mt-2 text-muted"><T>The coach may have unpublished their profile, or the link may be wrong.</T></p>
      <div className="mt-8 flex justify-center gap-3">
        <ButtonLink href="/coaches"><T>Search coaches</T></ButtonLink>
        <ButtonLink href="/" variant="outline">
          <T>Home</T>
        </ButtonLink>
      </div>
    </Container>
  );
}
