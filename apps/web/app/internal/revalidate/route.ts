import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/content";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Called by the API after every edit. */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("x-revalidate-secret") ?? "";
  if (!secret || !timingSafeEqual(digest(secret), digest(given))) return new Response(null, { status: 404 });
  revalidateTag(CONTENT_TAG, { expire: 0 });
  return new Response(null, { status: 204 });
}
