import type { Field } from "./fields.js";

export const LINK_KINDS = [
  { value: "scholar", label: "Google Scholar" },
  { value: "orcid", label: "ORCID" },
  { value: "researchgate", label: "ResearchGate" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "github", label: "GitHub" },
  { value: "website", label: "Website" },
] as const;

/** Home page sections. The key is fixed; titles, order and visibility are editable. */
export const SECTION_KEYS = [
  "about",
  "interests",
  "publications",
  "experience",
  "education",
  "awards",
  "supervision",
  "skills",
  "service",
  "reviewing",
  "memberships",
  "contact",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

/** One document holds everything that exists exactly once. Groups become tabs in the admin panel. */
export const SITE_GROUPS: readonly { key: string; label: string; help: string; fields: readonly Field[] }[] = [
  {
    key: "profile",
    label: "Profile",
    help: "Name, photo and biography.",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, half: true },
      { name: "position", label: "Position", type: "text", required: true, half: true },
      { name: "affiliation", label: "Affiliation", type: "text", half: true },
      { name: "location", label: "Location", type: "text", half: true },
      { name: "lead", label: "Opening line", type: "textarea", help: "One or two sentences under the name." },
      { name: "bio", label: "Biography", type: "textarea", help: "Leave an empty line between paragraphs." },
      { name: "photo", label: "Photo", type: "image", help: "A portrait photo works best. JPG, PNG or WebP, up to 10 MB." },
      { name: "cv", label: "CV (PDF)", type: "file", help: "The download button appears once a file is uploaded. Anyone can open it, so check it for private phone numbers and addresses." },
    ],
  },
  {
    key: "impact",
    label: "Research impact",
    help: "Update these numbers when Google Scholar changes.",
    fields: [
      {
        name: "stats",
        label: "Numbers",
        type: "list",
        fields: [
          { name: "value", label: "Number", type: "number", required: true, half: true },
          { name: "suffix", label: "Suffix", type: "text", placeholder: "+", half: true },
          { name: "label", label: "Label", type: "text", required: true },
        ],
      },
      { name: "recognition", label: "Recognition", type: "tags", help: "Short lines shown beside the numbers." },
    ],
  },
  {
    key: "contact",
    label: "Contact and links",
    help: "Everything here is public.",
    fields: [
      { name: "email", label: "Email", type: "email", required: true, half: true },
      { name: "emailAlt", label: "Second email", type: "email", half: true },
      { name: "phone", label: "Phone", type: "text", help: "Leave empty to keep it off the site.", half: true },
      { name: "contactNote", label: "Contact message", type: "textarea" },
      {
        name: "links",
        label: "Profiles",
        type: "list",
        fields: [
          { name: "kind", label: "Type", type: "select", options: LINK_KINDS, required: true, half: true },
          { name: "url", label: "Address", type: "url", required: true, half: true },
        ],
      },
    ],
  },
  {
    key: "sections",
    label: "Sections",
    help: "Rename, reorder or hide the sections of the home page.",
    fields: [
      {
        name: "sections",
        label: "Home page sections",
        type: "list",
        fixedRows: true,
        fields: [
          { name: "key", label: "Section", type: "select", options: SECTION_KEYS.map((key) => ({ value: key, label: key })), required: true, half: true },
          { name: "title", label: "Heading", type: "text", required: true, half: true },
          { name: "visible", label: "Visible", type: "boolean", half: true },
          { name: "menu", label: "Name in the top menu", type: "text", help: "Leave empty to keep it out of the menu.", half: true },
        ],
      },
    ],
  },
  {
    key: "search",
    label: "Search and sharing",
    help: "What Google and social networks show.",
    fields: [
      { name: "metaTitle", label: "Page title", type: "text", required: true },
      { name: "metaDescription", label: "Description", type: "textarea" },
    ],
  },
];

export const SITE_FIELDS: readonly Field[] = SITE_GROUPS.flatMap((group) => group.fields);
