import { SITE_GROUPS } from "@portfolio/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteEditor } from "@/components/admin/site-editor";

type Props = { params: Promise<{ group: string }> };

const find = (key: string) => SITE_GROUPS.find((group) => group.key === key);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).group)?.label };
}

export default async function SiteGroupPage({ params }: Props) {
  const group = find((await params).group);
  if (!group) notFound();
  return <SiteEditor key={group.key} group={group} />;
}
