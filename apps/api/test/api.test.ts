/**
 * Runs the compiled API against a real MongoDB, in its own database that is dropped afterwards.
 *   MONGODB_TEST_URI=mongodb://127.0.0.1:27017/portfolio_test pnpm --filter @portfolio/api test
 */
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getConnectionToken } from "@nestjs/mongoose";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

Object.assign(process.env, {
  NODE_ENV: "test",
  MONGODB_URI: process.env.MONGODB_TEST_URI ?? "mongodb://127.0.0.1:27017/portfolio_test",
  SITE_URL: "http://localhost:3029",
  SESSION_SECRET: "s".repeat(40),
  REVALIDATE_SECRET: "r".repeat(40),
  ADMIN_EMAIL: "owner@example.com",
  ADMIN_PASSWORD: "first-password",
  UPLOAD_DIR: mkdtempSync(join(tmpdir(), "portfolio-uploads-")),
});

const ADMIN = { "x-portfolio-admin": "1" };
let base = "";
let cookie = "";
let close: () => Promise<void>;

/** Tests check the parsed body with expect(), so its type is left open. */
type JsonResponse = Omit<Response, "json"> & { json(): Promise<any> };

function call(
  path: string,
  init: { method?: string; json?: unknown; headers?: Record<string, string>; body?: FormData } = {},
): Promise<JsonResponse> {
  return fetch(base + path, {
    method: init.method ?? "GET",
    headers: { ...(init.json === undefined ? {} : { "content-type": "application/json" }), ...init.headers },
    body: init.json === undefined ? init.body : JSON.stringify(init.json),
  });
}
const asAdmin = (path: string, init: Parameters<typeof call>[1] = {}) => call(path, { ...init, headers: { ...ADMIN, cookie, ...init.headers } });
const login = (email: string, password: string) => call("/auth/login", { method: "POST", json: { email, password }, headers: ADMIN });
const cookieFrom = (response: JsonResponse) => response.headers.getSetCookie()[0]?.split(";")[0] ?? "";

beforeAll(async () => {
  const { createApp } = (await import("../dist/app.factory.js" as string)) as typeof import("../src/app.factory.js");
  const app = await createApp();
  const db = app.get(getConnectionToken());
  await db.dropDatabase();
  await app.listen(0, "127.0.0.1");
  base = `${await app.getUrl()}/api`;
  close = async () => {
    await db.dropDatabase();
    await app.close();
  };
});
afterAll(() => close?.());

describe("public content", () => {
  it("is filled with the CV on first start", async () => {
    const content = await (await call("/public/content")).json();
    expect(content.site.name).toBe("Anichur Rahman");
    expect(content.publications.length).toBeGreaterThan(85);
    expect(content.publications[0].year).toBe(2026);
    expect(content.publications.at(-1).year).toBe(2019);
  });
});

describe("sign in", () => {
  it("rejects wrong details and requests without the admin header", async () => {
    expect((await login("owner@example.com", "wrong")).status).toBe(401);
    expect((await login("other@example.com", "first-password")).status).toBe(401);
    expect((await call("/auth/login", { method: "POST", json: { email: "owner@example.com", password: "first-password" } })).status).toBe(403);
  });

  it("protects every admin route", async () => {
    for (const path of ["/admin/site", "/admin/counts", "/admin/content/awards", "/admin/messages", "/auth/me"]) {
      expect((await call(path, { headers: ADMIN })).status, path).toBe(401);
    }
    expect((await call("/admin/site", { method: "PUT", json: {}, headers: ADMIN })).status).toBe(401);
    expect((await call("/admin/uploads", { method: "POST", headers: ADMIN })).status).toBe(401);
  });

  it("sets an HttpOnly, SameSite cookie", async () => {
    const response = await login("Owner@Example.com", "first-password");
    expect(response.status).toBe(200);
    expect(response.headers.getSetCookie()[0]).toMatch(/HttpOnly.*SameSite=Strict/);
    cookie = cookieFrom(response);
    expect(await (await asAdmin("/auth/me")).json()).toEqual({ email: "owner@example.com" });
  });

  it("blocks changes that come without the admin header", async () => {
    expect((await call("/admin/site", { method: "PUT", json: {}, headers: { cookie } })).status).toBe(403);
  });
});

describe("editing", () => {
  it("creates, updates, reorders and deletes an entry", async () => {
    const created = await asAdmin("/admin/content/awards", { method: "POST", json: { title: "Test award", year: "2026", extra: "ignored" } });
    expect(created.status).toBe(201);
    const award = await created.json();
    expect(award).not.toHaveProperty("extra");

    let list = await (await asAdmin("/admin/content/awards")).json();
    expect(list[0].id).toBe(award.id);

    const updated = await asAdmin(`/admin/content/awards/${award.id}`, { method: "PUT", json: { ...award, title: "Renamed" } });
    expect((await updated.json()).title).toBe("Renamed");

    const ids = [...list.slice(1), list[0]].map((entry: { id: string }) => entry.id);
    expect((await asAdmin("/admin/content/awards/order", { method: "PUT", json: { ids } })).status).toBe(204);
    list = await (await asAdmin("/admin/content/awards")).json();
    expect(list.at(-1).id).toBe(award.id);

    expect((await asAdmin(`/admin/content/awards/${award.id}`, { method: "DELETE" })).status).toBe(204);
    expect((await asAdmin(`/admin/content/awards/${award.id}`, { method: "DELETE" })).status).toBe(404);
  });

  it("explains what is wrong, per field", async () => {
    const response = await asAdmin("/admin/content/publications", {
      method: "POST",
      json: { title: "", authors: "Rahman, A.", venue: "X", year: 2026, category: "nope", status: "published", url: "javascript:alert(1)" },
    });
    expect(response.status).toBe(400);
    expect(Object.keys((await response.json()).errors).sort()).toEqual(["category", "title", "url"]);
  });

  it("saves the site document and keeps fields that were not sent", async () => {
    const response = await asAdmin("/admin/site", { method: "PUT", json: { position: "Doctoral researcher" } });
    expect(response.status).toBe(200);
    const { site } = await (await call("/public/content")).json();
    expect(site.position).toBe("Doctoral researcher");
    expect(site.name).toBe("Anichur Rahman");
  });

  it("answers 404 for unknown sections and malformed ids", async () => {
    expect((await asAdmin("/admin/content/nothing")).status).toBe(404);
    expect((await asAdmin("/admin/content/awards/not-an-id", { method: "DELETE" })).status).toBe(404);
  });
});

describe("uploads", () => {
  const send = (bytes: Uint8Array<ArrayBuffer> | Buffer, name: string) => {
    const body = new FormData();
    body.set("file", new Blob([new Uint8Array(bytes)]), name);
    return asAdmin("/admin/uploads", { method: "POST", body });
  };

  it("converts photos to WebP and serves them", async () => {
    const png = await sharp({ create: { width: 40, height: 50, channels: 3, background: "#2156c4" } }).png().toBuffer();
    const { url } = await (await send(png, "me.png")).json();
    const file = await fetch(base.replace(/\/api$/, "") + url);
    expect(file.headers.get("content-type")).toBe("image/webp");
  });

  it("accepts PDFs and refuses everything else, whatever the name says", async () => {
    expect((await (await send(Buffer.from("%PDF-1.7 test"), "cv.pdf")).json()).kind).toBe("pdf");
    expect((await send(Buffer.from("<script>alert(1)</script>"), "cv.pdf")).status).toBe(400);
    expect((await send(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), "a.png")).status).toBe(400);
    expect((await call("/files/..%2F..%2Fpackage.json")).status).toBe(404);
  });
});

describe("contact messages", () => {
  it("stores real messages, drops bots, and limits repeats", async () => {
    const message = { name: "Reader", email: "reader@example.com", message: "I would like to collaborate." };
    expect((await call("/public/messages", { method: "POST", json: { ...message, email: "nope" } })).status).toBe(400);
    expect((await call("/public/messages", { method: "POST", json: message })).status).toBe(201);
    expect((await call("/public/messages", { method: "POST", json: { ...message, website: "spam.example" } })).status).toBe(201);
    const inbox = await (await asAdmin("/admin/messages")).json();
    expect(inbox).toHaveLength(1);
    expect((await asAdmin(`/admin/messages/${inbox[0].id}`, { method: "PATCH", json: { read: true } })).status).toBe(204);
    expect(await (await asAdmin("/admin/messages/unread")).json()).toEqual({ count: 0 });

    await call("/public/messages", { method: "POST", json: message });
    expect((await call("/public/messages", { method: "POST", json: message })).status).toBe(429);
  });
});

describe("changing the password", () => {
  it("needs the current password and signs out other browsers", async () => {
    const other = cookie;
    const body = { email: "owner@example.com", newPassword: "second-password" };
    expect((await asAdmin("/auth/account", { method: "PUT", json: { ...body, currentPassword: "wrong" } })).status).toBe(400);
    const changed = await asAdmin("/auth/account", { method: "PUT", json: { ...body, currentPassword: "first-password" } });
    expect(changed.status).toBe(200);
    expect((await call("/auth/me", { headers: { cookie: other } })).status).toBe(401);
    expect((await call("/auth/me", { headers: { cookie: cookieFrom(changed) } })).status).toBe(200);
  });

  it("slows down password guessing", async () => {
    let last = 0;
    for (let i = 0; i < 8; i++) last = (await login("owner@example.com", "guess")).status;
    expect(last).toBe(429);
  });
});
