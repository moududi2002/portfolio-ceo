import type { PublicContent, SectionKey } from "@portfolio/content";
import type { ReactNode } from "react";
import { Hero } from "@/components/site/hero";
import {
  AboutSection,
  AwardsSection,
  ContactSection,
  EducationSection,
  ExperienceSection,
  InterestsSection,
  MembershipsSection,
  PublicationsSection,
  ReviewingSection,
  ServiceSection,
  SkillsSection,
  SupervisionSection,
} from "@/components/site/sections";
import { getContent } from "@/lib/content";

const sections: Record<SectionKey, (props: { content: PublicContent; title: string; tint: boolean }) => ReactNode> = {
  about: AboutSection,
  interests: InterestsSection,
  publications: PublicationsSection,
  experience: ExperienceSection,
  education: EducationSection,
  awards: AwardsSection,
  supervision: SupervisionSection,
  skills: SkillsSection,
  service: ServiceSection,
  reviewing: ReviewingSection,
  memberships: MembershipsSection,
  contact: ContactSection,
};

export default async function HomePage() {
  const content = await getContent();
  const visible = content.site.sections.filter(({ key, visible }) => {
    const entries = content[key as keyof PublicContent];
    return visible && !(Array.isArray(entries) && entries.length === 0);
  });
  return (
    <>
      <Hero content={content} />
      {visible.map(({ key, title }, index) => {
        const Section = sections[key];
        // "About" ends with a pale band, so counting starts again after it.
        const start = visible.findLastIndex((item, i) => item.key === "about" && i < index) + 1;
        return <Section key={key} content={content} title={title} tint={(index - start) % 2 === 1} />;
      })}
    </>
  );
}
