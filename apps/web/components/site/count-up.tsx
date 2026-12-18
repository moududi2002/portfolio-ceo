"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

const format = (value: number) => Math.round(value).toLocaleString("en-US");

/** Counts up once when first seen. The real number is in the HTML for readers without JavaScript. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element || !seen || reduce) return;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: [0.22, 0.8, 0.3, 1],
      onUpdate: (current) => {
        element.textContent = format(current);
      },
    });
    return () => {
      controls.stop();
      element.textContent = format(value);
    };
  }, [seen, value, reduce]);

  // The invisible copy keeps the line from shifting while the digits change.
  return (
    <span className="relative inline-block tabular-nums">
      <span className="invisible" aria-hidden>
        {format(value)}
      </span>
      <span ref={ref} className="absolute inset-0 text-right">
        {format(value)}
      </span>
    </span>
  );
}
