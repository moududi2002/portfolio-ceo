"use client";

import { COLLECTIONS, type Site } from "@portfolio/content";
import { CaretRight } from "@phosphor-icons/react";
import Link from "next/link";
import { LoadState } from "./load-state";
import { PageTitle } from "./shell";
import { useResource } from "./use-resource";

export function Overview() {
  const counts = useResource<Record<string, number>>("/admin/counts");
  const site = useResource<Site>("/admin/site");
  if (!counts.data || !site.data) {
    return (
      <LoadState
        problem={counts.problem || site.problem}
        retry={() => {
          void counts.load();
          void site.load();
        }}
      />
    );
  }

  const todo = [
    !site.data.cv && { href: "/admin/site/profile", text: "Upload the CV as a PDF to show the download button" },
    !site.data.photo && { href: "/admin/site/profile", text: "Add a profile photo" },
    site.data.links.length === 0 && { href: "/admin/site/contact", text: "Add profile links such as Google Scholar" },
  ].filter((item) => item !== false);

  return (
    <>
      <PageTitle title="Overview" help="Choose what to edit. Changes appear on the website as soon as you save." />
      {todo.length > 0 && (
        <section aria-labelledby="todo" className="mb-10 rounded-md bg-butter p-5">
          <h2 id="todo" className="font-sans font-semibold">
            Still to do
          </h2>
          <ul className="mt-1">
            {todo.map((item) => (
              <li key={item.text}>
                <Link href={item.href} className="inline-block py-1.5 underline underline-offset-4 hover:text-tie-deep">
                  {item.text}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ul className="border-b border-line">
        {COLLECTIONS.map((def) => (
          <li key={def.key}>
            <Link href={`/admin/content/${def.key}`} className="group flex items-center gap-4 border-t border-line py-4 transition-colors hover:text-tie">
              <span className="flex-1 font-serif text-xl">{def.label}</span>
              <span className="text-soft tabular-nums">{counts.data?.[def.key]}</span>
              <CaretRight aria-hidden className="text-soft transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
