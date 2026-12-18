import type { Publication } from "@portfolio/content";

const endStop = (text: string) => (/[.?!]$/.test(text) ? text : `${text}.`);

export function toApa(p: Publication): string {
  const status = p.status === "in-press" ? " (In press)." : "";
  return `${p.authors} (${p.year}). ${endStop(p.title)} ${endStop(p.venue)}${status}${p.url ? ` ${p.url}` : ""}`;
}

/** "Rahman, A., Kundu, D., … & Band, S. S." → ["Rahman, A.", "Kundu, D.", "others", "Band, S. S."] */
export function splitAuthors(authors: string): string[] {
  return authors
    .replace(/\s*\([^)]*\)\.?/g, "")
    .replace(/\bet al\.?/g, "…")
    .replace(/…/g, " others., ")
    .replace(/&/g, " ")
    .split(/(?<=\.)\s*,\s+/)
    .map((name) => name.replace(/\s+/g, " ").replace(/^[,\s]+|[,\s]+$/g, ""))
    .map((name) => (name === "others." ? "others" : name))
    .filter(Boolean);
}

export function toBibtex(p: Publication): string {
  const type = p.category.includes("journal") ? "article" : p.category === "book-chapter" ? "incollection" : "inproceedings";
  const container = type === "article" ? "journal" : "booktitle";
  const names = splitAuthors(p.authors);
  // BibTeX only understands "others" at the end of the list.
  const authors = [...names.filter((name) => name !== "others"), ...(names.includes("others") ? ["others"] : [])];
  const surname = (names[0] ?? "").split(",")[0]?.replace(/[^\p{L}]/gu, "").toLowerCase() || "paper";
  const word = p.title.toLowerCase().match(/[a-z0-9]{4,}/)?.[0] ?? "";
  const doi = p.url.match(/doi\.org\/(.+)$/)?.[1];
  const escape = (text: string) => text.replace(/([&%#_$])/g, "\\$1");
  const rows: [string, string | undefined][] = [
    ["title", `{${escape(p.title)}}`],
    ["author", escape(authors.join(" and "))],
    [container, escape(p.venue)],
    ["publisher", escape(p.publisher)],
    ["year", String(p.year)],
    ["doi", doi],
    ["url", p.url],
    ["note", p.status === "in-press" ? "In press" : undefined],
  ];
  const body = rows.filter(([, value]) => value).map(([key, value]) => `  ${key} = {${value}}`);
  return `@${type}{${surname}${p.year}${word},\n${body.join(",\n")}\n}`;
}

/** "Anichur Rahman" → "Rahman, A." as it appears in author lists. */
export function citedAs(name: string): string {
  const parts = name.trim().split(/\s+/);
  const surname = parts.pop() ?? "";
  return parts[0] ? `${surname}, ${parts[0][0]}.` : surname;
}
