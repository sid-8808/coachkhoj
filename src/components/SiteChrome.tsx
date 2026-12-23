import Image from "next/image";
import Link from "next/link";
import { AuthLink } from "@/components/AuthLink";
import { Container } from "@/components/ui";
import { getSettings } from "@/lib/settings";
import { ImageRightsNotice } from "@/components/ImageRightsNotice";
import { CookieSettingsLink } from "@/components/CookieNotice";
import { SITE } from "@/lib/site";

const NAV = [
  { href: "/coaches", label: "Find a coach" },
  { href: "/esports-coaches", label: "Esports" },
  { href: "/coach-stories", label: "Coach stories" },
  { href: "/jobs", label: "Coaching jobs" },
  { href: "/for-coaches", label: "For coaches" },
  { href: "/learn", label: "Learn" },
  { href: "/blog", label: "Guides" },
];

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="CoachKhoj home">
      <Image src="/logo.png" alt="" width={40} height={40} priority className="h-10 w-10" />
      <span className="font-display text-2xl font-semibold tracking-wide">
        COACH<span className="text-brand-red">KHOJ</span>
      </span>
    </Link>
  );
}

export async function Header() {
  const settings = await getSettings();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="border-b border-line bg-surface">
        <Container className="py-1.5 text-center text-[11px] text-muted sm:text-xs">
          <span className="text-ink">{settings.notice_bar}</span>{" "}
          <Link href="/about#how-it-works" className="underline">
            How it works
          </Link>
        </Container>
      </div>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-gold focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium text-muted xl:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <AuthLink />
          <details className="relative xl:hidden">
            <summary className="list-none rounded-xl border border-line px-3 py-2.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              Menu
            </summary>
            <nav aria-label="Mobile" className="absolute right-0 mt-2 w-56 rounded-2xl border border-line bg-white p-2 shadow-lg">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-2.5 text-sm hover:bg-surface">
                  {n.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </Container>
    </header>
  );
}

export async function Footer() {
  const settings = await getSettings();
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm text-muted">
            A free, non-profit directory helping athletes find coaches and helping coaches get recognised.
          </p>
        </div>
        <FooterCol
          title="Athletes & parents"
          links={[
            ["/coaches", "Search coaches"],
            ["/blog/how-to-choose-a-sports-coach-for-your-child", "Choosing a coach"],
            ["/coach-of-the-day", "Coach of the Day"],
            ["/coach-stories", "Coach stories"],
            ["/national-coaches", "National coaches"],
            ["/organisations", "Academies & clubs"],
            ["/learn", "Free courses for coaches"],
            ["/nominate", "Nominate a coach"],
          ]}
        />
        <FooterCol
          title="Coaches"
          links={[
            ["/for-coaches", "Why join"],
            ["/login?next=/dashboard", "Create free profile"],
            ["/dashboard", "Dashboard"],
            ["/jobs", "Coaching jobs"],
            ["/org/new", "For academies & schools"],
            ["/learn", "Free courses"],
            ["/blog", "Guides"],
          ]}
        />
        <FooterCol
          title="CoachKhoj"
          links={[
            ["/about", "About"],
            ["/contact", "Contact"],
            ["/privacy", "Privacy"],
            ["/terms", "Terms"],
            ["/security", "Security"],
            ["/content-policy", "Corrections & removal"],
          ]}
        />
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:justify-between">
          <span>
            © {year} {SITE.name}. A non-profit initiative by {SITE.owner} · <CookieSettingsLink />
          </span>
          <span>
            {settings.footer_tagline} Sport photos from{" "}
            <a href="https://unsplash.com/?utm_source=coachkhoj&utm_medium=referral" target="_blank" rel="noopener noreferrer" className="underline">
              Unsplash
            </a>
            .
          </span>
        </Container>
        <Container className="pb-5">
          <ImageRightsNotice />
        </Container>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="mb-3 text-sm font-semibold">{title}</p>
      <ul className="space-y-2 text-sm text-muted">
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="hover:text-ink hover:underline">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
