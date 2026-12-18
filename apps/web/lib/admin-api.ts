"use client";

/** A failed request. `fields` holds one message per form field, keyed by path. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, init: { method?: string; json?: unknown; body?: FormData } = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: init.method ?? "GET",
      headers: { "x-portfolio-admin": "1", ...(init.json === undefined ? {} : { "content-type": "application/json" }) },
      body: init.json === undefined ? init.body : JSON.stringify(init.json),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("The server did not answer. Check your connection and try again.", 0);
  }
  if (response.status === 401 && path !== "/auth/login") {
    // The session ended. Unsaved text would be lost by navigating, so only say so.
    throw new ApiError("You were signed out. Sign in again in a new tab, then save here.", 401);
  }
  const text = await response.text();
  const data = text.startsWith("{") || text.startsWith("[") ? JSON.parse(text) : null;
  if (!response.ok) {
    const fallback =
      response.status === 413 ? "The file is larger than 10 MB." : response.status === 429 ? "Too many attempts. Wait a few minutes and try again." : "Something went wrong on the server. Try again.";
    const message = response.status < 500 && response.status !== 413 && response.status !== 429 && typeof data?.message === "string" ? data.message : fallback;
    throw new ApiError(message, response.status, data?.errors);
  }
  return data as T;
}

export const messageOf = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Try again.");
