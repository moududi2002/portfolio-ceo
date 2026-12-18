import type { Field, Option } from "./fields.js";

export const PUBLICATION_CATEGORIES = [
  { value: "gsu-journal", label: "Georgia Southern journals" },
  { value: "high-impact-journal", label: "High-impact journals" },
  { value: "other-journal", label: "Other journals" },
  { value: "gsu-conference", label: "Georgia Southern conferences" },
  { value: "conference", label: "Conferences" },
  { value: "poster", label: "Posters and talks" },
  { value: "book-chapter", label: "Book chapter" },
] as const satisfies readonly Option[];

/** Icon names the website can draw. The drawings live in apps/web/components/icons.tsx. */
export const ICONS = [
  { value: "shield", label: "Shield" },
  { value: "circuit", label: "Circuit" },
  { value: "pulse", label: "Pulse" },
  { value: "blocks", label: "Linked blocks" },
  { value: "network", label: "Network" },
  { value: "devices", label: "Connected devices" },
  { value: "brain", label: "Brain" },
  { value: "atom", label: "Atom" },
  { value: "heart", label: "Heart" },
  { value: "cloud", label: "Cloud" },
  { value: "chart", label: "Chart" },
  { value: "book", label: "Book" },
] as const satisfies readonly Option[];

export interface CollectionDef {
  key: string;
  label: string;
  /** Used in buttons: "Add award". */
  singular: string;
  help: string;
  /** Which fields summarise an entry in the admin list. */
  titleField: string;
  metaFields: readonly string[];
  /** `year`: newest first, then manual order. `manual`: the order set in the admin panel. */
  sort: "manual" | "year";
  fields: readonly Field[];
}

const period: Field = { name: "period", label: "Period", type: "text", placeholder: "March 2023 – August 2025", half: true };

export const COLLECTIONS = [
  {
    key: "publications",
    label: "Publications",
    singular: "publication",
    help: "Shown newest first. Featured papers also appear on the home page.",
    titleField: "title",
    metaFields: ["year", "venue"],
    sort: "year",
    fields: [
      { name: "title", label: "Title", type: "textarea", required: true },
      { name: "authors", label: "Authors", type: "textarea", required: true, help: "APA style, for example: Rahman, A., Kundu, D., & Miah, A. S. M." },
      { name: "venue", label: "Journal, conference or book", type: "text", required: true, help: "Include volume, issue and pages if you have them." },
      { name: "publisher", label: "Publisher", type: "text", half: true },
      { name: "year", label: "Year", type: "number", required: true, half: true },
      { name: "category", label: "Category", type: "select", options: PUBLICATION_CATEGORIES, required: true, half: true },
      { name: "quartile", label: "Quartile", type: "select", options: ["Q1", "Q2", "Q3", "Q4"].map((q) => ({ value: q, label: q })), half: true },
      { name: "status", label: "Status", type: "select", options: [{ value: "published", label: "Published" }, { value: "in-press", label: "In press" }], required: true, half: true },
      { name: "url", label: "DOI or link", type: "url", placeholder: "https://doi.org/…" },
      { name: "featured", label: "Show on the home page", type: "boolean" },
    ],
  },
  {
    key: "interests",
    label: "Research interests",
    singular: "research interest",
    help: "The site counts papers whose title contains any of the match words.",
    titleField: "name",
    metaFields: ["keywords"],
    sort: "manual",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, half: true },
      { name: "icon", label: "Icon", type: "select", options: ICONS, required: true, half: true },
      { name: "keywords", label: "Match words", type: "tags", help: "Press Enter after each word. Used to find related papers by title." },
    ],
  },
  {
    key: "experience",
    label: "Experience",
    singular: "position",
    help: "Research and teaching positions.",
    titleField: "role",
    metaFields: ["organization", "period"],
    sort: "manual",
    fields: [
      { name: "role", label: "Role", type: "text", required: true },
      { name: "kind", label: "Type", type: "select", options: [{ value: "research", label: "Research" }, { value: "professional", label: "Professional" }], required: true, half: true },
      { ...period, required: true },
      { name: "organization", label: "Organization", type: "text", required: true },
      { name: "location", label: "Location", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    key: "education",
    label: "Education",
    singular: "degree",
    help: "Most recent first.",
    titleField: "degree",
    metaFields: ["institution", "period"],
    sort: "manual",
    fields: [
      { name: "degree", label: "Degree", type: "text", required: true },
      { name: "institution", label: "Institution", type: "text", required: true },
      { name: "location", label: "Location", type: "text", half: true },
      { ...period, required: true },
      { name: "result", label: "Result", type: "text", placeholder: "GPA 4.00 / 4.00", half: true },
      { name: "note", label: "Note", type: "text", placeholder: "1st position", half: true },
    ],
  },
  {
    key: "awards",
    label: "Awards and honors",
    singular: "award",
    help: "Featured awards are shown larger, at the top.",
    titleField: "title",
    metaFields: ["year", "issuer"],
    sort: "manual",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "issuer", label: "Awarded by", type: "text" },
      { name: "year", label: "Year", type: "text", placeholder: "2026 – 2027", half: true },
      { name: "link", label: "Certificate or link", type: "url", half: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "featured", label: "Feature this award", type: "boolean" },
    ],
  },
  {
    key: "supervision",
    label: "Supervision",
    singular: "project",
    help: "Undergraduate theses and projects supervised.",
    titleField: "title",
    metaFields: ["year"],
    sort: "manual",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "year", label: "Year", type: "text", half: true },
      { name: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    key: "skills",
    label: "Technical skills",
    singular: "skill group",
    help: "Each group is a row of tools.",
    titleField: "name",
    metaFields: ["items"],
    sort: "manual",
    fields: [
      { name: "name", label: "Group", type: "text", required: true },
      { name: "items", label: "Skills", type: "tags", help: "Press Enter after each skill." },
    ],
  },
  {
    key: "service",
    label: "Leadership and service",
    singular: "role",
    help: "Coaching, committees and advising.",
    titleField: "role",
    metaFields: ["organization", "period"],
    sort: "manual",
    fields: [
      { name: "role", label: "Role", type: "text", required: true },
      { name: "organization", label: "Organization", type: "text", required: true, half: true },
      period,
      { name: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    key: "reviewing",
    label: "Peer review",
    singular: "journal or conference",
    help: "Journals and conferences reviewed for.",
    titleField: "name",
    metaFields: ["kind"],
    sort: "manual",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "kind", label: "Type", type: "select", options: [{ value: "journal", label: "Journal" }, { value: "conference", label: "Conference" }], required: true, half: true },
    ],
  },
  {
    key: "memberships",
    label: "Memberships",
    singular: "membership",
    help: "Professional societies.",
    titleField: "organization",
    metaFields: ["grade"],
    sort: "manual",
    fields: [
      { name: "organization", label: "Organization", type: "text", required: true },
      { name: "grade", label: "Grade", type: "text", half: true },
    ],
  },
] as const satisfies readonly CollectionDef[];

export type CollectionKey = (typeof COLLECTIONS)[number]["key"];

export function findCollection(key: string): CollectionDef | undefined {
  return COLLECTIONS.find((collection) => collection.key === key);
}
