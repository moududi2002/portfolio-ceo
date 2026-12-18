import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicationBrowser } from "@/components/site/publication-browser";
import { citedAs } from "@/lib/citation";
import { getContent } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { site, publications } = await getContent();
  return { title: "Publications", description: `${publications.length} journal articles, conference papers, posters and book chapters by ${site.name}.` };
}

export default async function PublicationsPage() {
  const { site, publications, interests } = await getContent();
  return (
    <Suspense>
      <PublicationBrowser publications={publications} interests={interests} self={citedAs(site.name)} />
    </Suspense>
  );
}
