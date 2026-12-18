import { findCollection } from "@portfolio/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionEditor } from "@/components/admin/collection-editor";

type Props = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findCollection((await params).key)?.label };
}

export default async function CollectionPage({ params }: Props) {
  const { key } = await params;
  const def = findCollection(key);
  if (!def) notFound();
  return <CollectionEditor key={key} def={def} />;
}
