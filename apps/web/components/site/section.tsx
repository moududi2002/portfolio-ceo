import type { ReactNode } from "react";

/** Heading on the left, content on the right; stacked on small screens. */
export function Section({ id, title, aside, tint = false, children }: { id: string; title: string; aside?: ReactNode; tint?: boolean; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={tint ? "bg-mist" : "bg-white"}>
      <div className="shell grid gap-x-10 gap-y-8 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 id={`${id}-title`} className="text-title font-medium">
              {title}
            </h2>
            {aside && <div className="mt-4 max-w-sm text-soft">{aside}</div>}
          </div>
        </div>
        <div className="min-w-0 lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}
