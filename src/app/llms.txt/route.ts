import { SITE, absoluteUrl } from "@/lib/site";

export const revalidate = 86400;

/** Short guide for AI search engines: what CoachKhoj is and where the useful pages are. */
export function GET() {
  const body = `# ${SITE.name}

> ${SITE.name} is a free, non-profit directory of sports coaches in India, run by ${SITE.owner}. It is a listing portal, not a coaching academy: athletes and parents find coaches by sport and city and contact them directly. Free for coaches and families.

## Main pages
- [Find a coach](${absoluteUrl("/coaches")}): search coaches by sport and city
- [For coaches](${absoluteUrl("/for-coaches")}): create or claim a free profile
- [Learn](${absoluteUrl("/learn")}): free online courses for coaches, with free certificates and CoachKhoj learning badges
- [Coach stories](${absoluteUrl("/coach-stories")}): motivational stories of great coaches
- [National coaches](${absoluteUrl("/national-coaches")}): who coaches India's national teams
- [About](${absoluteUrl("/about")})

## Sport and city pages
Pages follow the pattern ${absoluteUrl("/{sport}-coaches-in-{city}")}, for example ${absoluteUrl("/badminton-coaches-in-pune")}. The full list is in the [sitemap](${absoluteUrl("/sitemap.xml")}).

## Notes
- Coach contact details are shared only with each coach's consent.
- Content may be shown and cited in search answers with a link to the page. It may not be used to train AI models.
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
