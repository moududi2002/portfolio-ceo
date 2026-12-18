"use client";

import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { pulseWave } from "@/lib/pulse";

const WIDTH = 1600;
const HEIGHT = 240;

interface Props {
  values: number[];
  /** Where the photo begins, as a share of the width. The line turns white from there on. */
  lightFrom?: number;
  /** Index of the beat to emphasise; null shows all equally. */
  selected?: number | null;
  className?: string;
}

/** The signature of the site: publications per year, drawn as a PPG pulse. */
export function PulseLine({ values, lightFrom = 1, selected = null, className = "" }: Props) {
  const id = useId();
  const reduce = useReducedMotion();
  const line = useRef<SVGPathElement>(null);
  // Tip of the line while it is being drawn; everything right of it is clipped away.
  const [tip, setTip] = useState<{ x: number; y: number } | null>({ x: 0, y: HEIGHT });
  const { path, beats } = pulseWave(values, WIDTH, HEIGHT);
  const last = beats.at(-1);
  const drawn = useRef(false);

  useEffect(() => {
    const element = line.current;
    // Drawn once. When the numbers change later, the line morphs instead.
    if (!element || !last || drawn.current) {
      setTip(null);
      return;
    }
    if (reduce) {
      setTip(null);
      return;
    }
    const length = element.getTotalLength();
    const controls = animate(0, 1, {
      duration: 2.6,
      ease: [0.45, 0.05, 0.35, 1],
      onUpdate: (value) => {
        const point = element.getPointAtLength(length * value);
        setTip({ x: point.x, y: point.y });
      },
      onComplete: () => {
        drawn.current = true;
        setTip(null);
      },
    });
    return () => {
      controls.stop();
      drawn.current = element.isConnected;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, reduce]);

  // The dot rides the tip, then rests on the latest peak.
  const dot = tip && last && tip.x < last.peakX ? tip : last && { x: last.peakX, y: last.peakY };
  const slot = WIDTH / Math.max(1, values.length);
  return (
    <div className={`relative ${className}`} aria-hidden>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id={`${id}-ink`} gradientUnits="userSpaceOnUse" x1="0" x2={WIDTH} y1="0" y2="0">
            <stop offset={lightFrom} stopColor="var(--color-tie)" />
            <stop offset={lightFrom} stopColor="#fff" />
          </linearGradient>
          <clipPath id={`${id}-drawn`}>
            <rect x={-10} y={-20} width={(tip?.x ?? WIDTH) + 10} height={HEIGHT + 40} />
          </clipPath>
          <clipPath id={`${id}-beat`}>
            <rect x={(selected ?? 0) * slot} y={-20} width={slot} height={HEIGHT + 40} />
          </clipPath>
        </defs>
        <motion.path
          ref={line}
          d={path}
          fill="none"
          stroke={`url(#${id}-ink)`}
          strokeWidth={3}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          clipPath={`url(#${id}-drawn)`}
          initial={false}
          animate={{ d: path, opacity: selected === null ? 1 : 0.32 }}
          transition={{ duration: 0.45, ease: [0.22, 0.8, 0.3, 1] }}
        />
        {selected !== null && (
          <motion.path initial={false} animate={{ d: path }} transition={{ duration: 0.45, ease: [0.22, 0.8, 0.3, 1] }} fill="none" stroke={`url(#${id}-ink)`} strokeWidth={5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" clipPath={`url(#${id}-beat)`} />
        )}
      </svg>
      {dot && (
        <span
          className="absolute size-3.5 -translate-1/2 rounded-full border-[3px] border-white bg-tie"
          style={{ left: `${(dot.x / WIDTH) * 100}%`, top: `${(dot.y / HEIGHT) * 100}%` }}
        />
      )}
    </div>
  );
}
