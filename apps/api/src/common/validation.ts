import { BadRequestException } from "@nestjs/common";
import type { z } from "zod";

/** Parses input or answers 400 with one message per field, keyed by path ("links.0.url"). */
export function parseOrThrow<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) errors[issue.path.join(".")] ??= issue.message;
  throw new BadRequestException({ message: "Check the highlighted fields", errors });
}
