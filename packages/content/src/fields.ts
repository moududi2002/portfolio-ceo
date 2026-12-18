import { z } from "zod";

/**
 * Every editable piece of content is described once, here, as a list of fields.
 * The API turns the list into a validator and the admin panel turns the same
 * list into a form, so adding a field in one place is enough.
 */
export type FieldType =
  | "text"
  | "textarea"
  | "url"
  | "email"
  | "number"
  | "boolean"
  | "select"
  | "tags"
  | "image"
  | "file"
  | "list";

export interface Option {
  value: string;
  label: string;
}

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  placeholder?: string;
  required?: boolean;
  options?: readonly Option[];
  /** Only for `list`: the fields of each row. */
  fields?: readonly Field[];
  /** Only for `list`: rows may be reordered and edited, not added or removed. */
  fixedRows?: boolean;
  /** Half-width on large screens. */
  half?: boolean;
}

const MAX_TEXT = 600;
const MAX_LONG_TEXT = 12_000;

/** Accepts web addresses and files served by this site. Blocks `javascript:` and friends. */
const link = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => value === "" || /^https?:\/\/[^\s]+$/i.test(value) || /^\/(?!\/)[^\s]*$/.test(value), {
    message: "Use a full address starting with https://",
  });

function fieldSchema(field: Field): z.ZodType {
  switch (field.type) {
    case "text":
    case "textarea": {
      const max = field.type === "text" ? MAX_TEXT : MAX_LONG_TEXT;
      const base = z.string().trim().max(max, `Keep this under ${max} characters`);
      return field.required ? base.min(1, "This cannot be empty") : base.default("");
    }
    case "email": {
      const base = z.union([z.literal(""), z.email("Enter a valid email address")]);
      return field.required ? z.email("Enter a valid email address") : base.default("");
    }
    case "url":
    case "image":
    case "file":
      return field.required ? link.refine((v) => v !== "", "This cannot be empty") : link.default("");
    case "number": {
      const base = z.number({ error: `${field.label} must be a number` }).finite();
      return field.required ? base : base.default(0);
    }
    case "boolean":
      return z.boolean().default(false);
    case "select": {
      const values = (field.options ?? []).map((option) => option.value);
      const base = z.enum(values as [string, ...string[]], { error: `Choose a ${field.label.toLowerCase()}` });
      return field.required ? base : z.union([z.literal(""), base]).default("");
    }
    case "tags":
      return z.array(z.string().trim().min(1).max(120)).max(100).default([]);
    case "list":
      return z.array(fieldsSchema(field.fields ?? [])).max(60).default([]);
  }
}

export function fieldsSchema(fields: readonly Field[]) {
  return z.object(Object.fromEntries(fields.map((field) => [field.name, fieldSchema(field)])));
}

/** A blank value for a new form. */
export function emptyValues(fields: readonly Field[]): Record<string, unknown> {
  return Object.fromEntries(
    fields.map((field) => {
      switch (field.type) {
        case "boolean":
          return [field.name, false];
        case "number":
          return [field.name, field.name === "year" ? new Date().getFullYear() : 0];
        case "tags":
        case "list":
          return [field.name, []];
        case "select":
          return [field.name, field.required ? (field.options?.[0]?.value ?? "") : ""];
        default:
          return [field.name, ""];
      }
    }),
  );
}
