"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <main className="shell grid min-h-screen content-center gap-5">
      <h1 className="text-title">The admin panel cannot reach the API</h1>
      <p className="max-w-prose text-soft">Check that the API is running on the server, then try again.</p>
      <button type="button" onClick={reset} className="button button-solid justify-self-start">
        Try again
      </button>
    </main>
  );
}
