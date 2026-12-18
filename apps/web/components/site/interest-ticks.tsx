"use client";

import { motion } from "motion/react";

/** One tick per matching paper, so the rows can be compared at a glance. */
export function InterestTicks({ count }: { count: number }) {
  return (
    <motion.span
      aria-hidden
      className="flex h-6 items-end gap-[3px]"
      initial="rest"
      whileInView="shown"
      viewport={{ once: true, amount: 0.9 }}
      transition={{ staggerChildren: 0.018 }}
    >
      {Array.from({ length: Math.min(count, 60) }, (_, index) => (
        <motion.span
          key={index}
          className="h-full w-[3px] origin-bottom bg-tie/55 transition-colors group-hover:bg-tie"
          variants={{ rest: { scaleY: 0.25 }, shown: { scaleY: 1 } }}
          transition={{ duration: 0.35, ease: [0.22, 0.8, 0.3, 1] }}
        />
      ))}
    </motion.span>
  );
}
