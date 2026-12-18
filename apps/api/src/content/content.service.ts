import { Injectable, Logger, NotFoundException, type OnApplicationBootstrap } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import { COLLECTIONS, type CollectionDef, emptyValues, fieldsSchema, findCollection, type PublicContent, SITE_FIELDS } from "@portfolio/content";
import { seedContent, seedSite } from "@portfolio/content/seed";
import type { Connection, Model } from "mongoose";
import { z } from "zod";
import { parseOrThrow } from "../common/validation.js";
import { type EntryDocument, modelName, SITE_ID, SITE_MODEL } from "./content.models.js";
import { RevalidateService } from "./revalidate.service.js";

type Values = Record<string, unknown>;
type SavedEntry = Values & { id: string };

const siteSchema = fieldsSchema(SITE_FIELDS);
const orderSchema = z.object({ ids: z.array(z.string()).max(2000) });

@Injectable()
export class ContentService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ContentService.name);

  constructor(
    @InjectConnection() private readonly db: Connection,
    private readonly revalidate: RevalidateService,
  ) {}

  /** First start on an empty database: fill it with the CV content. */
  async onApplicationBootstrap() {
    if (await this.sites.exists({ _id: SITE_ID })) return;
    await this.seed();
    this.logger.log("Empty database: loaded the starting content");
  }

  async seed() {
    for (const def of COLLECTIONS) {
      const model = this.entries(def.key);
      await model.deleteMany({});
      const schema = fieldsSchema(def.fields);
      await model.insertMany(seedContent[def.key].map((entry, order) => ({ ...schema.parse(entry), order })));
    }
    // Written last: its presence marks the seed as complete.
    await this.sites.replaceOne({ _id: SITE_ID }, { _id: SITE_ID, ...siteSchema.parse(seedSite) }, { upsert: true });
  }

  async publicContent(): Promise<PublicContent> {
    const [site, ...lists] = await Promise.all([this.getSite(), ...COLLECTIONS.map((def) => this.list(def.key))]);
    return { site, ...Object.fromEntries(COLLECTIONS.map((def, index) => [def.key, lists[index]])) } as unknown as PublicContent;
  }

  // Site (single document)

  async getSite(): Promise<Values> {
    const { _id, createdAt, updatedAt, ...values } = ((await this.sites.findById(SITE_ID).lean()) ?? {}) as Values;
    return { ...emptyValues(SITE_FIELDS), ...values };
  }

  async updateSite(input: unknown): Promise<Values> {
    const current = await this.getSite();
    const values = parseOrThrow(siteSchema, { ...current, ...(z.record(z.string(), z.unknown()).safeParse(input).data ?? {}) });
    await this.sites.updateOne({ _id: SITE_ID }, { $set: values }, { upsert: true });
    await this.revalidate.run();
    return values;
  }

  // Collections

  async list(key: string): Promise<SavedEntry[]> {
    const def = this.definition(key);
    const rows = await this.entries(key)
      .find()
      .sort(def.sort === "year" ? { year: -1, order: 1 } : { order: 1 })
      .lean();
    return rows.map((row) => this.present(def, row));
  }

  async create(key: string, input: unknown): Promise<SavedEntry> {
    const def = this.definition(key);
    const values = parseOrThrow(fieldsSchema(def.fields), input);
    const first = await this.entries(key).findOne().sort({ order: 1 }).lean();
    const row = await this.entries(key).create({ ...values, order: (first?.order ?? 1) - 1 });
    await this.revalidate.run();
    return this.present(def, row.toObject());
  }

  async update(key: string, id: string, input: unknown): Promise<SavedEntry> {
    const def = this.definition(key);
    const values = parseOrThrow(fieldsSchema(def.fields), input);
    const row = await this.entries(key).findByIdAndUpdate(id, { $set: values }, { returnDocument: "after" }).lean();
    if (!row) throw new NotFoundException("This entry no longer exists");
    await this.revalidate.run();
    return this.present(def, row);
  }

  async remove(key: string, id: string): Promise<void> {
    this.definition(key);
    const { deletedCount } = await this.entries(key).deleteOne({ _id: id });
    if (!deletedCount) throw new NotFoundException("This entry no longer exists");
    await this.revalidate.run();
  }

  async reorder(key: string, input: unknown): Promise<void> {
    this.definition(key);
    const { ids } = parseOrThrow(orderSchema, input);
    const model = this.entries(key);
    const known = new Set((await model.find({}, { _id: 1 }).lean()).map((row) => String(row._id)));
    const writes = ids
      .filter((id) => known.has(id))
      .map((id, order) => ({ updateOne: { filter: { _id: id }, update: { $set: { order } } } }));
    if (writes.length) await model.bulkWrite(writes);
    await this.revalidate.run();
  }

  async counts(): Promise<Record<string, number>> {
    const pairs = await Promise.all(COLLECTIONS.map(async ({ key }) => [key, await this.entries(key).countDocuments()] as const));
    return Object.fromEntries(pairs);
  }

  private definition(key: string): CollectionDef {
    const def = findCollection(key);
    if (!def) throw new NotFoundException("Unknown section");
    return def;
  }

  private entries(key: string): Model<EntryDocument> {
    return this.db.model<EntryDocument>(modelName(key));
  }

  private get sites(): Model<{ _id: string }> {
    return this.db.model<{ _id: string }>(SITE_MODEL);
  }

  /** Fills in fields added after the entry was saved, and drops database bookkeeping. */
  private present(def: CollectionDef, row: object): SavedEntry {
    const { _id, order, createdAt, updatedAt, ...values } = row as Values;
    return { ...emptyValues(def.fields), ...values, id: String(_id) };
  }
}
