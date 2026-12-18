import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  HOST: z.string().default("127.0.0.1"),
  PORT: z.coerce.number().int().default(4029),
  MONGODB_URI: z.string().min(1),
  SITE_URL: z.url().default("http://localhost:3029"),
  WEB_INTERNAL_URL: z.url().default("http://127.0.0.1:3029"),
  SESSION_SECRET: z.string().min(32, "must be at least 32 characters"),
  REVALIDATE_SECRET: z.string().min(32, "must be at least 32 characters"),
  ADMIN_EMAIL: z.union([z.literal(""), z.email()]).default(""),
  ADMIN_PASSWORD: z.string().default(""),
  UPLOAD_DIR: z.string().default("./uploads"),
});

export type Env = z.infer<typeof schema>;

export function validateEnv(raw: Record<string, unknown>): Env {
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  const lines = result.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`);
  throw new Error(`Check apps/api/.env\n${lines.join("\n")}`);
}
