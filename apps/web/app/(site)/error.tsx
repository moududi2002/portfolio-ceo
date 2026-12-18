"use client";

export default function SiteError({ reset }: { reset: () => void }) {
  return (
    <section className="shell grid min-h-[70vh] content-center gap-5">
      <h1 className="text-title">This page could not load</h1>
      <p className="max-w-prose text-soft">The website cannot reach its content right now. Try again in a minute.</p>
      <button type="button" onClick={reset} className="button button-solid justify-self-start">
        Try again
      </button>
    </section>
  );
}
