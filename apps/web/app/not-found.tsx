import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="shell grid min-h-screen content-center gap-5">
      <h1 className="text-title">There is no page at this address</h1>
      <p className="text-soft">The link may be old or mistyped.</p>
      <Link href="/" className="button button-solid justify-self-start">
        Go to the home page
      </Link>
    </main>
  );
}
