import type { Publication } from "@portfolio/content";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { toApa, toBibtex } from "@/lib/citation";
import { CopyButton } from "./copy-button";

/** Makes the site owner easy to find in a long author list. */
function Authors({ authors, self }: { authors: string; self: string }) {
  const escaped = self.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // "Rahman, A." but not "Rahman, A. B."
  const parts = authors.split(new RegExp(`(${escaped}(?!\\s?[A-Z]\\.))`));
  return parts.map((part, index) =>
    part === self ? (
      <strong key={index} className="font-semibold text-ink">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

export function PublicationItem({ publication: p, self, level = 3 }: { publication: Publication; self: string; level?: 3 | 4 }) {
  const Heading = `h${level}` as "h3" | "h4";
  return (
    <article className="py-6">
      <Heading className="max-w-[46rem] font-serif text-[1.3rem] leading-snug font-medium text-pretty">
        {p.url ? (
          <a href={p.url} target="_blank" rel="noopener" className="group transition-colors hover:text-tie">
            {p.title}
            <ArrowUpRight
              aria-hidden
              className="ml-1 inline size-[0.8em] align-baseline text-tie transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>
        ) : (
          p.title
        )}
      </Heading>
      <p className="mt-2 max-w-[46rem] text-[0.97rem] text-soft">
        <Authors authors={p.authors} self={self} />
      </p>
      <p className="mt-1.5 max-w-[46rem] text-[0.97rem]">
        <cite>{p.venue}</cite>
        {p.publisher && <span className="text-soft"> ({p.publisher})</span>}
        {p.quartile && (
          <span className="ml-2 rounded-sm bg-butter px-1.5 py-0.5 text-sm font-semibold text-butter-deep" title={`${p.quartile} journal`}>
            {p.quartile}
          </span>
        )}
        {p.status === "in-press" && <span className="ml-2 rounded-sm bg-mist px-1.5 py-0.5 text-sm font-semibold text-tie-deep">In press</span>}
      </p>
      <div className="mt-2 flex flex-wrap gap-x-5 text-[0.95rem]">
        <CopyButton text={toApa(p)} label="Copy citation" />
        <CopyButton text={toBibtex(p)} label="Copy BibTeX" />
      </div>
    </article>
  );
}
