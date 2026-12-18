"use client";

import type { Entry, Experience } from "@portfolio/content";
import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";

interface Workplace {
  organization: string;
  location: string;
  roles: Entry<Experience>[];
}

function byWorkplace(items: Entry<Experience>[]): Workplace[] {
  const groups: Workplace[] = [];
  for (const item of items) {
    const last = groups.at(-1);
    if (last?.organization === item.organization) last.roles.push(item);
    else groups.push({ organization: item.organization, location: item.location, roles: [item] });
  }
  return groups;
}

/** Positions grouped by workplace. The line fills as you read down. */
export function Timeline({ items }: { items: Entry<Experience>[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 65%", "end 65%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  return (
    <div ref={ref} className="relative pl-8 sm:pl-11">
      <span aria-hidden className="absolute top-2 bottom-2 left-[5px] w-0.5 bg-line" />
      <motion.span aria-hidden className="absolute top-2 bottom-2 left-[5px] w-0.5 origin-top bg-tie" style={{ scaleY: fill }} />
      <ol className="space-y-12">
        {byWorkplace(items).map((place, index) => (
          <li key={`${place.organization}-${index}`} className="relative">
            <motion.span
              aria-hidden
              className="absolute top-2 -left-8 size-3 rounded-full border-2 border-tie sm:-left-11"
              initial={{ backgroundColor: "#ffffff" }}
              whileInView={{ backgroundColor: "#1f55b5" }}
              viewport={{ margin: "0px 0px -35% 0px" }}
            />
            <h3 className="text-[1.4rem] leading-snug font-medium">{place.organization}</h3>
            {place.location && <p className="text-soft">{place.location}</p>}
            <ul className="mt-4 space-y-4">
              {place.roles.map((role) => (
                <li key={role.id} className="grid gap-x-6 sm:grid-cols-[1fr_15.5rem]">
                  <p className="font-semibold">{role.role}</p>
                  <p className="text-soft sm:text-right">{role.period}</p>
                  {role.description && <p className="mt-1 max-w-[38rem] text-soft sm:col-span-2">{role.description}</p>}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
