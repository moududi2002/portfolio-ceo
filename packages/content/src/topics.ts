import type { Interest, Publication } from "./types.js";

/**
 * Does this paper's title mention the topic? Longer match words match the start of a
 * word ("secur" finds "security"); words of three letters or fewer must match in full.
 */
export function matchesInterest(publication: Pick<Publication, "title">, interest: Pick<Interest, "keywords">): boolean {
  const title = publication.title.toLowerCase();
  return interest.keywords.some((keyword) => {
    const escaped = keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const end = keyword.length <= 3 ? "(?![a-z0-9])" : "";
    return new RegExp(`(^|[^a-z0-9])${escaped}${end}`).test(title);
  });
}
