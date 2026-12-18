import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  type OnModuleInit,
  Param,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { FileInterceptor } from "@nestjs/platform-express";
import type { Response } from "express";
import sharp from "sharp";
import { AdminGuard } from "../auth/admin.guard.js";
import type { Env } from "../common/env.js";

const MAX_BYTES = 10 * 1024 * 1024;
const STORED_NAME = /^[a-f0-9]{32}\.(webp|pdf)$/;

@Controller()
export class UploadsController implements OnModuleInit {
  private readonly directory: string;

  constructor(config: ConfigService<Env, true>) {
    this.directory = resolve(config.get("UPLOAD_DIR", { infer: true }));
  }

  async onModuleInit() {
    await mkdir(this.directory, { recursive: true });
  }

  /** Accepts a photo or a PDF. The type is decided by the file's contents, not its name. */
  @Post("admin/uploads")
  @UseGuards(AdminGuard)
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: MAX_BYTES, files: 1 } }))
  async upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) throw new BadRequestException("Choose a file to upload");
    const isPdf = file.buffer.subarray(0, 5).toString("latin1") === "%PDF-";
    const name = `${randomBytes(16).toString("hex")}.${isPdf ? "pdf" : "webp"}`;
    await writeFile(resolve(this.directory, name), isPdf ? file.buffer : await this.toWebp(file.buffer));
    return { url: `/api/files/${name}`, kind: isPdf ? "pdf" : "image" };
  }

  @Get("files/:name")
  serve(@Param("name") name: string, @Res() response: Response) {
    if (!STORED_NAME.test(name)) throw new NotFoundException();
    response.sendFile(name, { root: this.directory, maxAge: "365d", immutable: true }, (error) => {
      if (error && !response.headersSent) response.status(404).json({ statusCode: 404, message: "File not found" });
    });
  }

  /** Re-encoding also strips camera and location data from photos. */
  private async toWebp(input: Buffer): Promise<Buffer> {
    try {
      const image = sharp(input, { limitInputPixels: 60_000_000 });
      const { format } = await image.metadata();
      if (!["jpeg", "png", "webp"].includes(format ?? "")) throw new Error("unsupported");
      return await image.rotate().resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
    } catch {
      throw new BadRequestException("Use a JPG, PNG or WebP image, or a PDF");
    }
  }
}
