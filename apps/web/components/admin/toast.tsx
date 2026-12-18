"use client";

import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";

interface Toast {
  id: number;
  text: string;
  tone: "good" | "bad";
}
const ToastContext = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const show = useCallback((text: string, tone: Toast["tone"] = "good") => setToast({ id: Date.now(), text, tone }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.tone === "good" ? 3000 : 8000);
    return () => clearTimeout(timer);
  }, [toast]);

  const Mark = toast?.tone === "bad" ? WarningCircle : CheckCircle;
  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-[70] flex justify-center">
        <AnimatePresence mode="wait">
          {toast && (
            <motion.p
              key={toast.id}
              className={`flex items-center gap-3 rounded-lg px-5 py-3 text-white ${toast.tone === "bad" ? "bg-danger" : "bg-ink"}`}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Mark weight="fill" className="size-5 shrink-0" aria-hidden /> {toast.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}
