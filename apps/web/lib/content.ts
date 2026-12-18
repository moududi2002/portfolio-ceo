import "server-only";
import type { PublicContent } from "@portfolio/content";
import { connection } from "next/server";

export const CONTENT_TAG = "content";
export const API_URL = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:4029";
export const SITE_URL = process.env.SITE_URL ?? "http://localhost:3029";

/**
 * All website content. Cached, and refreshed the moment something is saved in the
 * admin panel. If the API is briefly down, the last good copy keeps being served.
 */
export async function getContent(): Promise<PublicContent> {
  await connection(); // Rendered on request, so building the site does not need the API.
  const response = await fetch(`${API_URL}/api/public/content`, { next: { tags: [CONTENT_TAG], revalidate: 300 } });
  if (!response.ok) throw new Error(`Content API answered ${response.status}`);
  return response.json();
}
