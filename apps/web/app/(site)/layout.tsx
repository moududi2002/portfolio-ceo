import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MotionRoot } from "@/components/motion-root";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { getContent, SITE_URL } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  const images = site.photo ? [{ url: site.photo, alt: `Portrait of ${site.name}` }] : undefined;
  return {
    title: { default: site.metaTitle, template: `%s | ${site.name}` },
    description: site.metaDescription,
    openGraph: { type: "profile", siteName: site.name, title: site.metaTitle, description: site.metaDescription, images },
    twitter: { card: "summary", title: site.metaTitle, description: site.metaDescription, images: site.photo || undefined },
  };
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { site } = await getContent();
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: SITE_URL,
    image: site.photo ? new URL(site.photo, SITE_URL).href : undefined,
    jobTitle: site.position,
    affiliation: site.affiliation ? { "@type": "Organization", name: site.affiliation } : undefined,
    sameAs: site.links.map((link) => link.url),
  };
  const menu = site.sections.filter((section) => section.visible && section.menu).map(({ key, menu }) => ({ key, title: menu }));

  return (
    <MotionRoot>
      <a href="#main" className="button button-solid fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">
        Skip to content
      </a>
      <SiteHeader
          name={site.name}
          photo={site.photo}
          menu={menu}
          cv={site.cv}
        />
      <main id="main">{children}</main>
      <SiteFooter site={site} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
    </MotionRoot>
  );
}
