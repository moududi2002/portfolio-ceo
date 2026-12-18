"use client";

import type { PublicContent } from "@portfolio/content";
import { ArrowDown, DownloadSimple } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { countByYear, papers } from "@/lib/pulse";
import { PulseLine } from "./pulse-chart";

/** Keep in step with sm:w-[36%] on the photo. */
const PHOTO_SHARE = 0.36;

export function Hero({ content }: { content: PublicContent }) {
  const { site, publications } = content;
  const years = countByYear(publications.map((p) => p.year));
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section className="relative overflow-hidden bg-mist lg:min-h-[min(calc(100svh-4.5rem),54rem)]">
      {site.photo && (
        <motion.div
          className="relative h-[26rem] overflow-hidden sm:absolute sm:top-0 sm:right-0 sm:h-[32rem] sm:w-[36%] lg:bottom-0 lg:h-auto"
          initial={{ clipPath: "inset(0 0 0 12%)" }}
          animate={{ clipPath: "inset(0 0 0 0%)" }}
          transition={{ duration: 1.2, ease: [0.22, 0.8, 0.3, 1] }}
        >
          {/* Uploaded photos are already resized and converted by the API. */}
          <img src={site.photo} alt={`Portrait of ${site.name}`} fetchPriority="high" className="size-full object-cover object-[50%_18%]" />
          <div className="absolute inset-x-0 bottom-0 hidden h-72 bg-linear-to-t from-ink/85 via-ink/45 to-transparent lg:block" />
        </motion.div>
      )}

      <div className="shell relative pt-10 pb-12 sm:min-h-[34rem] lg:flex lg:min-h-[min(calc(100svh-4.5rem),54rem)] lg:flex-col lg:justify-start lg:pt-[clamp(2rem,6.5vh,5rem)] lg:pb-64">
        <div className="sm:w-[60%] sm:pr-8">
          <h1 className="text-display font-medium">{site.name}</h1>
          <p className="mt-6 text-xl leading-snug font-semibold lg:text-[1.4rem]">
            {site.position}
            {site.affiliation && <span className="block font-normal text-soft">{[site.affiliation, site.location].filter(Boolean).join(", ")}</span>}
          </p>
          {site.lead && <p className="mt-5 max-w-[36rem] text-lg text-ink">{site.lead}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/publications" className="button button-solid">
              Read the publications
            </Link>
            {site.cv ? (
              <a href={site.cv} target="_blank" rel="noopener" className="button button-line">
                <DownloadSimple weight="bold" aria-hidden /> Download CV
              </a>
            ) : (
              <a href="#contact" className="button button-line">
                <ArrowDown weight="bold" aria-hidden /> Get in touch
              </a>
            )}
          </div>
        </div>
      </div>

      {years.length > 1 && (
        <div className="relative pb-5 lg:absolute lg:inset-x-0 lg:bottom-0">
          <div className="hidden lg:block">
            <PulseLine values={years.map((y) => y.count)} lightFrom={site.photo ? 1 - PHOTO_SHARE : 1} selected={hovered} className="h-40" />
          </div>
          <div className="lg:hidden">
            <PulseLine values={years.map((y) => y.count)} className="h-28" />
          </div>
          <ul className="relative mt-3 flex" aria-label="Publications per year">
            {years.map(({ year, count }, index) => (
              <li key={year} className="flex-1">
                <Link
                  href={`/publications?year=${year}`}
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                  className={`block py-1 pr-[6%] text-center text-sm leading-tight transition-colors sm:text-base ${
                    site.photo && (index + 0.44) / years.length > 1 - PHOTO_SHARE ? "lg:text-white" : ""
                  }`}
                >
                  <span className="font-semibold">{year}</span>
                  <span className="block text-[0.8em] max-sm:hidden">{papers(count)}</span>
                  <span className="block text-[0.85em] sm:hidden" aria-label={papers(count)}>
                    {count}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
