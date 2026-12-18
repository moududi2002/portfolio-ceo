"use client";

import { type Entry, type Interest, matchesInterest, type Publication, PUBLICATION_CATEGORIES } from "@portfolio/content";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { countByYear, papers } from "@/lib/pulse";
import { PublicationItem } from "./publication-item";
import { PulseLine } from "./pulse-chart";

interface Props {
  publications: Entry<Publication>[];
  interests: Entry<Interest>[];
  self: string;
}

const KEYS = ["q", "category", "topic", "year"] as const;
type Filters = Record<(typeof KEYS)[number], string>;

export function PublicationBrowser({ publications, interests, self }: Props) {
  const params = useSearchParams();
  const fromUrl = (): Filters => ({
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    topic: params.get("topic") ?? "",
    year: params.get("year") ?? "",
  });
  const [filters, setFilters] = useState<Filters>(fromUrl);
  const search = useDeferredValue(filters.q.trim().toLowerCase());

  // Following a link to this page with other filters, or pressing Back, updates the list.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setFilters(fromUrl()), [params]);

  function change(next: Partial<Filters>) {
    const merged = { ...filters, ...next };
    setFilters(merged);
    const query = new URLSearchParams(KEYS.filter((key) => merged[key]).map((key) => [key, merged[key]]));
    window.history.replaceState(null, "", query.size ? `?${query}` : window.location.pathname);
  }

  // Everything except the year, so the pulse keeps showing every year of the current search.
  const matching = useMemo(() => {
    const interest = interests.find((item) => item.name === filters.topic);
    return publications.filter(
      (p) =>
        (!filters.category || p.category === filters.category) &&
        (!interest || matchesInterest(p, interest)) &&
        search.split(/\s+/).every((word) => `${p.title} ${p.authors} ${p.venue} ${p.publisher} ${p.year}`.toLowerCase().includes(word)),
    );
  }, [publications, interests, filters.category, filters.topic, search]);

  const allYears = useMemo(() => countByYear(publications.map((p) => p.year)).map((item) => item.year), [publications]);
  const counts = allYears.map((year) => matching.filter((p) => p.year === year).length);
  const shown = filters.year ? matching.filter((p) => String(p.year) === filters.year) : matching;
  const groups = [...allYears].reverse().flatMap((year) => {
    const items = shown.filter((p) => p.year === year);
    return items.length ? [{ year, items }] : [];
  });
  const selected = filters.year ? allYears.indexOf(Number(filters.year)) : -1;
  const filtered = KEYS.some((key) => filters[key]);

  return (
    <>
      <section className="bg-mist pt-12 lg:pt-16">
        <div className="shell">
          <h1 className="text-[clamp(2.75rem,6vw,5rem)] leading-none font-medium tracking-[-0.03em]">Publications</h1>
        </div>
        <div className="mt-8 lg:mt-2">
          <PulseLine values={counts} selected={selected >= 0 ? selected : null} className="h-28 lg:h-40" />
          <ul className="mt-3 flex pb-5" aria-label="Filter by year">
            {allYears.map((year, index) => {
              const on = filters.year === String(year);
              return (
                <li key={year} className="flex-1 pr-[0.7%] text-center">
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={!counts[index] && !on}
                    onClick={() => change({ year: on ? "" : String(year) })}
                    className={`min-h-11 rounded-full px-2 text-sm leading-tight transition-colors sm:px-4 sm:text-base ${
                      on ? "bg-tie text-white" : "hover:text-tie disabled:text-soft/70"
                    }`}
                  >
                    <span className="font-semibold">{year}</span>
                    <span className="block text-[0.82em] tabular-nums" aria-label={papers(counts[index] ?? 0)}>
                      {counts[index]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="shell py-10 lg:py-14">
        <div className="grid gap-4 md:grid-cols-[1fr_15rem_17rem]">
          <div className="relative">
            <label htmlFor="search" className="mb-1.5 block font-semibold">
              Search
            </label>
            <MagnifyingGlass aria-hidden className="pointer-events-none absolute bottom-3.5 left-3.5 size-5 text-soft" />
            <input
              id="search"
              type="search"
              value={filters.q}
              onChange={(event) => change({ q: event.target.value })}
              placeholder="Title, co-author or journal"
              className="field pl-11"
            />
          </div>
          <div>
            <label htmlFor="category" className="mb-1.5 block font-semibold">
              Type
            </label>
            <select id="category" value={filters.category} onChange={(event) => change({ category: event.target.value })} className="field h-[2.97rem]">
              <option value="">All types</option>
              {PUBLICATION_CATEGORIES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="topic" className="mb-1.5 block font-semibold">
              Topic
            </label>
            <select id="topic" value={filters.topic} onChange={(event) => change({ topic: event.target.value })} className="field h-[2.97rem]">
              <option value="">All topics</option>
              {interests.map(({ id, name }) => (
                <option key={id} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 flex min-h-11 flex-wrap items-center gap-x-5">
          <p role="status" className="text-soft">
            {filtered ? `${shown.length} of ${papers(publications.length)}` : papers(publications.length)}
          </p>
          {filtered && (
            <button type="button" onClick={() => change({ q: "", category: "", topic: "", year: "" })} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-tie hover:text-tie-deep">
              <X weight="bold" aria-hidden /> Clear filters
            </button>
          )}
        </div>

        {groups.map(({ year, items }) => (
          <section key={year} aria-labelledby={`year-${year}`} className="grid gap-x-10 border-t border-line pt-6 pb-8 lg:grid-cols-12">
            <h2 id={`year-${year}`} className="text-title font-medium lg:sticky lg:top-24 lg:col-span-3 lg:self-start lg:pt-5">
              {year}
            </h2>
            <ul className="divide-y divide-line lg:col-span-9">
              {items.map((publication) => (
                <li key={publication.id}>
                  <PublicationItem publication={publication} self={self} />
                </li>
              ))}
            </ul>
          </section>
        ))}

        {shown.length === 0 && (
          <div className="border-t border-line py-16">
            <p className="font-serif text-2xl">No papers match these filters</p>
            <p className="mt-2 text-soft">Try fewer words, or clear the filters to see everything.</p>
          </div>
        )}
      </section>
    </>
  );
}
