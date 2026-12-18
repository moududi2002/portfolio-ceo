import { COLLECTIONS } from "@portfolio/content";
import { Schema } from "mongoose";

export interface EntryDocument {
  _id: unknown;
  order: number;
  [field: string]: unknown;
}

/**
 * Field rules live in @portfolio/content and are enforced by ContentService before
 * anything is saved, so these schemas only describe what every entry shares.
 */
function entrySchema() {
  const schema = new Schema({ order: { type: Number, required: true, index: true } }, { strict: false, timestamps: true, versionKey: false });
  return schema;
}

export const SITE_ID = "site";
export const SITE_MODEL = "Site";
export const modelName = (key: string) => `content:${key}`;

export const contentModels = [
  { name: SITE_MODEL, collection: "site", schema: new Schema({ _id: String }, { strict: false, timestamps: true, versionKey: false }) },
  ...COLLECTIONS.map(({ key }) => ({ name: modelName(key), collection: key, schema: entrySchema() })),
];
