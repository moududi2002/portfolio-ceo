"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

export function CopyButton({ text, label, done = "Copied", className = "" }: { text: string; label: string; done?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const copied = state === "copied";
  return (
    <button type="button" onClick={copy} className={`inline-flex min-h-9 items-center gap-1.5 text-tie hover:text-tie-deep ${className}`}>
      <span className="relative grid size-[1.1em] place-items-center" aria-hidden>
        <AnimatePresence initial={false}>
          <motion.span
            key={copied ? "check" : "copy"}
            className="absolute"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {copied ? <Check weight="bold" /> : <Copy />}
          </motion.span>
        </AnimatePresence>
      </span>
      <span aria-live="polite">{copied ? done : state === "failed" ? "Copying is blocked" : label}</span>
    </button>
  );
}
