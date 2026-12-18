"use client";

import { DownloadSimple, List, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface Props {
  name: string;
  photo: string;
  menu: { key: string; title: string }[];
  cv: string;
}

/** Which menu section is on screen. Reads the line one third down the window. */
function useCurrentSection(keys: string, enabled: boolean) {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    if (!enabled) {
      setCurrent("");
      return;
    }
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        setCurrent([...visible].at(-1) ?? "");
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    for (const key of keys.split(",")) {
      const element = document.getElementById(key);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [keys, enabled]);
  return current;
}

export function SiteHeader({ name, photo, menu, cv }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const current = useCurrentSection(menu.map((item) => item.key).join(","), path === "/");
  const active = path.startsWith("/publications") ? "publications" : current;

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/92 backdrop-blur-md">
      <div className="shell flex h-18 items-center justify-between gap-6">
        <Link
          href="/"
          className="flex items-center gap-3 font-serif text-[1.35rem] font-semibold tracking-tight"
        >
          <img
            src={photo}
            alt={name}
            className="size-11 rounded-full object-cover border border-line"
          />
          <span>{name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {menu.map(({ key, title }) => (
            <Link
              key={key}
              href={`/#${key}`}
              aria-current={active === key ? "true" : undefined}
              className={`relative px-3 py-2 text-[0.97rem] transition-colors hover:text-tie ${active === key ? "text-tie" : "text-ink"}`}
            >
              {title}
              {active === key && (
                <motion.span
                  layoutId="menu-mark"
                  className="absolute inset-x-3 -bottom-[0.82rem] h-[3px] bg-tie"
                  transition={{ type: "spring", stiffness: 420, damping: 38 }}
                />
              )}
            </Link>
          ))}
          {cv && (
            <a href={cv} target="_blank" rel="noopener" className="button button-line ml-3">
              <DownloadSimple weight="bold" aria-hidden /> CV
            </a>
          )}
        </nav>

        <button
          type="button"
          className="-mr-2 grid size-11 place-items-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={26} aria-hidden /> : <List size={26} aria-hidden />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Main"
            className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] origin-top overflow-y-auto bg-white lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.32, ease: [0.22, 0.8, 0.3, 1] }}
          >
            <ul className="shell divide-y divide-line py-4">
              {menu.map(({ key, title }) => (
                <li key={key}>
                  <Link href={`/#${key}`} onClick={() => setOpen(false)} className="block py-4 font-serif text-2xl">
                    {title}
                  </Link>
                </li>
              ))}
              {cv && (
                <li className="pt-6">
                  <a href={cv} target="_blank" rel="noopener" className="button button-solid">
                    <DownloadSimple weight="bold" aria-hidden /> Download CV
                  </a>
                </li>
              )}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
