import type { CollectionKey } from "./collections.js";
import type { SectionKey } from "./site.js";

export interface Publication {
  title: string;
  authors: string;
  venue: string;
  publisher: string;
  year: number;
  category: string;
  quartile: string;
  status: string;
  url: string;
  featured: boolean;
}
export interface Interest { name: string; icon: string; keywords: string[] }
export interface Experience { role: string; kind: string; organization: string; location: string; period: string; description: string }
export interface Education { degree: string; institution: string; location: string; period: string; result: string; note: string }
export interface Award { title: string; issuer: string; year: string; link: string; description: string; featured: boolean }
export interface Supervision { title: string; year: string; description: string }
export interface SkillGroup { name: string; items: string[] }
export interface Service { role: string; organization: string; period: string; description: string }
export interface Reviewing { name: string; kind: string }
export interface Membership { organization: string; grade: string }

export interface ContentMap {
  publications: Publication;
  interests: Interest;
  experience: Experience;
  education: Education;
  awards: Award;
  supervision: Supervision;
  skills: SkillGroup;
  service: Service;
  reviewing: Reviewing;
  memberships: Membership;
}

// Fails to compile if a collection is added without a type, or the reverse.
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
export const contentMapIsComplete: Same<CollectionKey, keyof ContentMap> = true;

export type Entry<T> = T & { id: string };

export interface Site {
  name: string;
  position: string;
  affiliation: string;
  location: string;
  lead: string;
  bio: string;
  photo: string;
  cv: string;
  stats: { value: number; suffix: string; label: string }[];
  recognition: string[];
  email: string;
  emailAlt: string;
  phone: string;
  contactNote: string;
  links: { kind: string; url: string }[];
  sections: { key: SectionKey; title: string; visible: boolean; menu: string }[];
  metaTitle: string;
  metaDescription: string;
}

/** Everything the public website needs, in one response. */
export type PublicContent = { site: Site } & { [K in CollectionKey]: Entry<ContentMap[K]>[] };

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}
