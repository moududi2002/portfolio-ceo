"use client";

import { COLLECTIONS, SITE_GROUPS } from "@portfolio/content";
import { ArrowSquareOut, List, SignOut, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { api, messageOf } from "@/lib/admin-api";
import { useToast } from "./toast";

/** Fired by the inbox when a message is read or deleted. */
export const MESSAGES_CHANGED = "portfolio:messages-changed";

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const path = usePathname();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  const refresh = useCallback(() => {
    api<{ count: number }>("/admin/messages/unread").then(
      ({ count }) => setUnread(count),
      () => {},
    );
  }, []);
  useEffect(() => {
    setOpen(false);
    refresh();
    window.addEventListener(MESSAGES_CHANGED, refresh);
    return () => window.removeEventListener(MESSAGES_CHANGED, refresh);
  }, [path, refresh]);

  async function signOut() {
    try {
      await api("/auth/logout", { method: "POST" });
      window.location.assign("/admin/login");
    } catch (error) {
      toast(messageOf(error), "bad");
    }
  }

  const item = (href: string, label: string, badge = 0) => (
    <li key={href}>
      <Link
        href={href}
        aria-current={path === href ? "page" : undefined}
        className={`flex min-h-10 items-center justify-between rounded-md px-3 py-1.5 transition-colors ${
          path === href ? "bg-tie font-semibold text-white" : "hover:bg-white"
        }`}
      >
        {label}
        {badge > 0 && (
          <span className="rounded-full bg-butter px-2 text-sm font-semibold text-butter-deep">
            {badge}
            <span className="sr-only"> unread</span>
          </span>
        )}
      </Link>
    </li>
  );

  return (
    <div className="min-h-screen text-base lg:grid lg:grid-cols-[17rem_1fr]">
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-mist px-4 lg:hidden">
        <p className="font-serif text-lg font-semibold">Website admin</p>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="admin-menu" className="-mr-2 grid size-11 place-items-center">
          {open ? <X size={24} aria-hidden /> : <List size={24} aria-hidden />}
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>

      <aside
        id="admin-menu"
        className={`${open ? "block" : "hidden"} fixed inset-x-0 top-14 bottom-0 z-20 overflow-y-auto bg-mist px-4 py-5 lg:sticky lg:top-0 lg:block lg:h-screen lg:border-r lg:border-line`}
      >
        <p className="mb-5 hidden px-3 font-serif text-xl font-semibold lg:block">Website admin</p>
        <nav aria-label="Admin">
          <ul>
            {item("/admin", "Overview")}
            {item("/admin/messages", "Messages", unread)}
          </ul>
          <h2 className="mt-6 mb-1 px-3 font-sans text-sm text-soft">Page settings</h2>
          <ul>{SITE_GROUPS.map((group) => item(`/admin/site/${group.key}`, group.label))}</ul>
          <h2 className="mt-6 mb-1 px-3 font-sans text-sm text-soft">Content</h2>
          <ul>{COLLECTIONS.map((def) => item(`/admin/content/${def.key}`, def.label))}</ul>
          <h2 className="mt-6 mb-1 px-3 font-sans text-sm text-soft">You</h2>
          <ul>
            {item("/admin/account", "Account")}
            <li>
              <a href="/" target="_blank" className="flex min-h-10 items-center gap-2 rounded-md px-3 hover:bg-white">
                View website <ArrowSquareOut aria-hidden />
              </a>
            </li>
            <li>
              <button type="button" onClick={signOut} className="flex min-h-10 w-full items-center gap-2 rounded-md px-3 text-left hover:bg-white">
                Sign out <SignOut aria-hidden />
              </button>
            </li>
          </ul>
          <p className="mt-2 truncate px-3 text-sm text-soft" title={email}>
            {email}
          </p>
        </nav>
      </aside>

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
}

export function PageTitle({ title, help, children }: { title: string; help?: string; children?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[2rem] leading-tight font-medium">{title}</h1>
        {help && <p className="mt-1 text-soft">{help}</p>}
      </div>
      {children}
    </header>
  );
}
