"use client";

import { useCallback, useEffect, useState } from "react";
import { api, messageOf } from "@/lib/admin-api";

/** Loads one API address and keeps it in state. */
export function useResource<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [problem, setProblem] = useState("");
  const load = useCallback(async () => {
    setProblem("");
    try {
      setData(await api<T>(path));
    } catch (error) {
      setProblem(messageOf(error));
    }
  }, [path]);
  useEffect(() => {
    void load();
  }, [load]);
  return { data, setData, problem, load };
}

/** Asks before closing or leaving the tab while there are unsaved changes. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || event.ctrlKey || event.metaKey) return;
      if (!window.confirm("Leave without saving your changes?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);
}
