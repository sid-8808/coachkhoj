import type { Metadata, Viewport } from "next";
import { CookieNotice } from "@/components/CookieNotice";
import "../globals.css";
import { notFound } from "next/navigation";
import { Footer, Header } from "@/components/SiteChrome";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALES, LOCALE_TAGS, dictFor, isLocale, type Locale } from "@/lib/i18n";
import { JsonLd } from "@/components/ui";
import { SITE, SITE_URL, absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { languages: Object.fromEntries(LOCALES.map((l) => [LOCALE_TAGS[l], `/${l}`])) },
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE.name}: ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: ["sports coach", "coach near me", "cricket coach", "badminton coach", "football coach", "sports academy", "India"],
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `${SITE.name}: ${SITE.tagline}`,
    description: SITE.description,
    url: SITE_URL,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#F5B800",
  width: "device-width",
  initialScale: 1,
};

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang: raw } = await params;
  if (!isLocale(raw)) notFound();
  const lang: Locale = raw;
  return (
    <html lang={LOCALE_TAGS[lang]} className="h-full">
      <body className="flex min-h-full flex-col">
        <I18nProvider lang={lang} dict={dictFor(lang)}>
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              name: SITE.name,
              url: SITE_URL,
              logo: absoluteUrl("/logo.png"),
              description:
                "Free, non-profit directory of sports coaches in India. A listing portal, not a coaching academy: athletes and parents find coaches by sport and city and contact them directly.",
              foundingDate: "2016",
              areaServed: { "@type": "Country", name: "India" },
              knowsAbout: ["Sports coaching", "Coach education", "Youth sport safeguarding"],
              email: SITE.email,
              contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: SITE.email, url: absoluteUrl("/contact"), availableLanguage: ["English", "Hindi"] },
              publishingPrinciples: absoluteUrl("/content-policy"),
              parentOrganization: { "@type": "NGO", name: SITE.owner, description: "Section 8 non-profit company, India" },
            },
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE.name,
              url: SITE_URL,
              potentialAction: {
                "@type": "SearchAction",
                target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/coaches?q={search_term_string}` },
                "query-input": "required name=search_term_string",
              },
            },
          ]}
        />
        <Header lang={lang} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer lang={lang} />
        <CookieNotice />
        </I18nProvider>
      </body>
    </html>
  );
}
