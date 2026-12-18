"use client";

import type { Award, Entry } from "@portfolio/content";
import { ArrowUpRight, CaretDown } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

/** Guilloche rosette, the engraved pattern on certificates. Turns a little when its award is pointed at. */
function Rosette({ petals }: { petals: number }) {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden className="size-full transition-transform duration-1000 ease-out-soft group-hover:rotate-45">
      {Array.from({ length: petals }, (_, index) => (
        <ellipse key={index} rx="46" ry="17" fill="none" stroke="currentColor" strokeWidth="0.9" transform={`rotate(${(index * 180) / petals})`} />
      ))}
      <circle r="11" fill="currentColor" />
    </svg>
  );
}

function CertificateLink({ award }: { award: Award }) {
  if (!award.link) return null;
  return (
    <a href={award.link} target="_blank" rel="noopener" className="ink-link mt-2 inline-block font-semibold">
      View document
      <span className="sr-only"> for {award.title}</span>
      <ArrowUpRight aria-hidden className="ml-0.5 inline size-[0.85em]" />
    </a>
  );
}

const FIRST = 4;

export function AwardList({ awards }: { awards: Entry<Award>[] }) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const featured = awards.filter((award) => award.featured);
  const others = awards.filter((award) => !award.featured);
  const row = (award: Entry<Award>) => (
    <li key={award.id} className="grid gap-x-8 gap-y-1 border-t border-line py-5 sm:grid-cols-[7.5rem_1fr]">
      <p className="text-soft">{award.year}</p>
      <div>
        <h3 className="text-xl leading-snug font-medium">{award.title}</h3>
        {award.issuer && <p className="mt-0.5 text-soft">{award.issuer}</p>}
        {award.description && <p className="mt-1.5 max-w-[40rem]">{award.description}</p>}
        <CertificateLink award={award} />
      </div>
    </li>
  );

  return (
    <>
      <ul className="grid gap-px overflow-hidden rounded-[4px] sm:grid-cols-2">
        {featured.map((award, index) => (
          <li key={award.id} className="group relative flex min-h-64 flex-col justify-between overflow-hidden bg-butter p-6 sm:p-7">
            <div className="absolute -top-10 -right-10 size-44 text-butter-deep/30">
              <Rosette petals={8 + index * 2} />
            </div>
            <p className="relative font-semibold text-butter-deep">{award.year}</p>
            <div className="relative pt-20">
              <h3 className="text-[1.45rem] leading-[1.18] font-medium">{award.title}</h3>
              {award.issuer && <p className="mt-2 text-[0.97rem] leading-snug">{award.issuer}</p>}
              {award.description && <p className="mt-2 text-[0.97rem] leading-snug">{award.description}</p>}
              <CertificateLink award={award} />
            </div>
          </li>
        ))}
      </ul>

      {others.length > 0 && (
        <div className="mt-10">
          <ul className="border-b border-line">{others.slice(0, FIRST).map(row)}</ul>
          <AnimatePresence initial={false}>
            {open && (
              <motion.ul
                id={listId}
                className="overflow-hidden border-b border-line"
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 0.8, 0.3, 1] }}
              >
                {others.slice(FIRST).map(row)}
              </motion.ul>
            )}
          </AnimatePresence>
          {others.length > FIRST && (
            <button type="button" className="button button-line mt-6" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)}>
              {open ? "Show fewer awards" : `Show ${others.length - FIRST} more awards`}
              <CaretDown weight="bold" aria-hidden className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
            </button>
          )}
        </div>
      )}
    </>
  );
}
