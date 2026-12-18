import { LINK_KINDS, matchesInterest, type PublicContent } from "@portfolio/content";
import Link from "next/link";
import { InterestIcon, ProfileIcon } from "@/components/icons";
import { citedAs } from "@/lib/citation";
import { papers } from "@/lib/pulse";
import { AwardList } from "./awards";
import { ContactForm } from "./contact-form";
import { CopyButton } from "./copy-button";
import { CountUp } from "./count-up";
import { InterestTicks } from "./interest-ticks";
import { PublicationItem } from "./publication-item";
import { Section } from "./section";
import { Timeline } from "./timeline";

interface Props {
  content: PublicContent;
  title: string;
  /** Sections alternate between white and pale blue. */
  tint: boolean;
}

export function AboutSection({ content: { site }, title }: Props) {
  const [first, ...rest] = site.bio.split(/\n\s*\n/).filter(Boolean);
  return (
    <>
      <Section
        id="about"
        title={title}
        aside={
          <ul className="space-y-1">
            {site.links.map(({ kind, url }) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener me" className="inline-flex min-h-9 items-center gap-3 text-ink transition-colors hover:text-tie">
                  <ProfileIcon kind={kind} className="size-5 text-tie" />
                  {LINK_KINDS.find((item) => item.value === kind)?.label ?? "Website"}
                </a>
              </li>
            ))}
          </ul>
        }
      >
        <p className="font-serif text-[1.45rem] leading-[1.45] text-pretty lg:text-[1.7rem]">{first}</p>
        {rest.map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="mt-6 max-w-[44rem] text-soft">
            {paragraph}
          </p>
        ))}
      </Section>
      {site.stats.length > 0 && (
        <section aria-label="Research impact" className="bg-mist">
          <div className="shell py-16 lg:py-24">
            <p className="max-w-[66rem] font-serif text-statement text-soft">
              {site.stats.map(({ value, suffix, label }, index) => (
                <span key={label}>
                  <span className="whitespace-nowrap font-medium text-tie">
                    <CountUp value={value} />
                    {suffix}
                  </span>{" "}
                  <span className={label.length <= 12 ? "whitespace-nowrap" : ""}>{label}</span>
                  {index < site.stats.length - 1 ? ", " : "."}
                </span>
              ))}
            </p>
            {site.recognition.length > 0 && (
              <ul className="mt-10 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:max-w-[60rem]">
                {site.recognition.map((line) => (
                  <li key={line} className="border-l-[3px] border-tie pl-4">
                    {line}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </>
  );
}

export function InterestsSection({ content: { interests, publications }, title, tint }: Props) {
  if (!interests.length) return null;
  return (
    <Section id="interests" title={title} tint={tint} aside="Each line stands for one paper on the topic. Choose a topic to read them.">
      <ul className="border-b border-line">
        {interests.map((interest) => {
          const count = publications.filter((p) => matchesInterest(p, interest)).length;
          const row = (
            <>
              <InterestIcon name={interest.icon} className="size-9 shrink-0 text-tie" />
              <span className="flex min-w-0 flex-1 flex-col gap-x-6 gap-y-2 md:flex-row md:items-center">
                <span className="font-serif text-[1.35rem] leading-snug md:w-[19rem] md:shrink-0">{interest.name}</span>
                <InterestTicks count={count} />
              </span>
              <span className="text-soft tabular-nums">{count > 0 && papers(count)}</span>
            </>
          );
          const classes = "group flex items-center gap-5 border-t border-line py-5";
          return (
            <li key={interest.id}>
              {count > 0 ? (
                <Link href={`/publications?topic=${encodeURIComponent(interest.name)}`} className={`${classes} transition-colors hover:text-tie`}>
                  {row}
                </Link>
              ) : (
                <div className={classes}>{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function PublicationsSection({ content: { site, publications }, title, tint }: Props) {
  const featured = publications.filter((p) => p.featured);
  if (!publications.length) return null;
  return (
    <Section
      id="publications"
      title={title}
      tint={tint}
      aside={
        <Link href="/publications" className="button button-solid mt-2">
          See all {publications.length} publications
        </Link>
      }
    >
      <ul className="-mt-6 divide-y divide-line">
        {(featured.length ? featured : publications.slice(0, 5)).map((publication) => (
          <li key={publication.id} className="grid gap-x-6 sm:grid-cols-[4.5rem_1fr]">
            <p className="pt-7 text-soft max-sm:-mb-6">{publication.year}</p>
            <PublicationItem publication={publication} self={citedAs(site.name)} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function ExperienceSection({ content: { experience }, title, tint }: Props) {
  if (!experience.length) return null;
  return (
    <Section id="experience" title={title} tint={tint}>
      <Timeline items={experience} />
    </Section>
  );
}

export function EducationSection({ content: { education }, title, tint }: Props) {
  if (!education.length) return null;
  return (
    <Section id="education" title={title} tint={tint}>
      <ol className="space-y-10">
        {education.map((item) => (
          <li key={item.id} className="grid gap-x-8 gap-y-1 sm:grid-cols-[1fr_13rem]">
            <div>
              <h3 className="text-[1.5rem] leading-snug font-medium">{item.degree}</h3>
              <p className="mt-1">{item.institution}</p>
              <p className="text-soft">{item.location}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-soft">{item.period}</p>
              <p className="font-semibold">{item.result}</p>
              {item.note && <p className="text-tie">{item.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function AwardsSection({ content: { awards }, title, tint }: Props) {
  if (!awards.length) return null;
  return (
    <Section id="awards" title={title} tint={tint}>
      <AwardList awards={awards} />
    </Section>
  );
}

export function SupervisionSection({ content: { supervision }, title, tint }: Props) {
  if (!supervision.length) return null;
  return (
    <Section id="supervision" title={title} tint={tint} aside="Undergraduate theses and projects, guided from scoping to final evaluation.">
      <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {supervision.map((item) => (
          <li key={item.id}>
            <h3 className="text-xl leading-snug font-medium">{item.title}</h3>
            <p className="mt-1 text-soft">
              {item.description} {item.year && <span className="whitespace-nowrap">({item.year})</span>}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function SkillsSection({ content: { skills }, title, tint }: Props) {
  if (!skills.length) return null;
  return (
    <Section id="skills" title={title} tint={tint}>
      <dl className="space-y-7">
        {skills.map((group) => (
          <div key={group.id} className="grid gap-x-8 gap-y-1 sm:grid-cols-[13rem_1fr]">
            <dt className="pt-1 text-soft">{group.name}</dt>
            <dd className="font-serif text-[1.45rem] leading-snug">{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function ServiceSection({ content: { service }, title, tint }: Props) {
  if (!service.length) return null;
  return (
    <Section id="service" title={title} tint={tint}>
      <ul className="space-y-7">
        {service.map((item) => (
          <li key={item.id} className="grid gap-x-8 gap-y-1 sm:grid-cols-[1fr_9rem]">
            <div>
              <h3 className="font-sans text-[1.08rem] leading-snug font-semibold">{item.role}</h3>
              <p className="text-soft">{item.organization}</p>
              {item.description && <p className="mt-1 max-w-[40rem] text-soft">{item.description}</p>}
            </div>
            <p className="text-soft sm:text-right">{item.period}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function ReviewingSection({ content: { reviewing }, title, tint }: Props) {
  const groups = [
    { label: "Journals", items: reviewing.filter((item) => item.kind === "journal") },
    { label: "Conferences", items: reviewing.filter((item) => item.kind === "conference") },
  ].filter((group) => group.items.length);
  if (!groups.length) return null;
  return (
    <Section id="reviewing" title={title} tint={tint}>
      <div className="space-y-12">
        {groups.map((group) => (
          <div key={group.label}>
            <h3 className="text-[1.4rem] font-medium">{group.label}</h3>
            <ul className={`mt-4 gap-x-10 ${group.label === "Journals" ? "sm:columns-2" : ""}`}>
              {group.items.map((item) => (
                <li key={item.id} className="break-inside-avoid py-1.5 leading-snug">
                  {item.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function MembershipsSection({ content: { memberships }, title, tint }: Props) {
  if (!memberships.length) return null;
  return (
    <Section id="memberships" title={title} tint={tint}>
      <ul className="border-b border-line">
        {memberships.map((item) => (
          <li key={item.id} className="flex flex-wrap justify-between gap-x-8 border-t border-line py-4">
            <span className="font-serif text-xl">{item.organization}</span>
            <span className="text-soft">{item.grade}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function ContactSection({ content: { site }, title, tint }: Props) {
  return (
    <section id="contact" aria-labelledby="contact-title" className={`relative overflow-hidden ${tint ? "bg-mist" : "bg-white"}`}>
      <div className="shell grid gap-x-16 gap-y-12 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <h2 id="contact-title" className="text-statement font-medium">
            {title}
          </h2>
          {site.contactNote && <p className="mt-5 max-w-md text-lg text-soft">{site.contactNote}</p>}
          <ul className="mt-8 space-y-4">
            {[site.email, site.emailAlt].filter(Boolean).map((email) => (
              <li key={email}>
                <a href={`mailto:${email}`} className="ink-link font-serif text-[clamp(1.15rem,2.2vw,1.5rem)] break-all">
                  {email}
                </a>
                <CopyButton text={email} label="Copy" className="ml-4 text-[0.95rem]" />
              </li>
            ))}
            {site.phone && (
              <li>
                <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="ink-link font-serif text-xl">
                  {site.phone}
                </a>
              </li>
            )}
          </ul>
          <p className="mt-8 text-soft">{[site.affiliation, site.location].filter(Boolean).join(", ")}</p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
