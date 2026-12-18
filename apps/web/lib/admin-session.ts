import "server-only";
import { cookies } from "next/headers";
import { API_URL } from "./content";

/** The signed-in admin, or null. Asks the API each time, so a revoked session ends at once. */
export async function getAdmin(): Promise<{ email: string } | null> {
  const cookie = (await cookies()).toString();
  if (!cookie) return null;
  const response = await fetch(`${API_URL}/api/auth/me`, { headers: { cookie }, cache: "no-store" });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Session check answered ${response.status}`);
  return response.json();
}
