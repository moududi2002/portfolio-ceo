"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** People who ask their device for less motion get the finished state straight away. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
