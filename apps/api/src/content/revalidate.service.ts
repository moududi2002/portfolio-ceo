import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Env } from "../common/env.js";

/** Tells the website to drop its cached content, so an edit shows up straight away. */
@Injectable()
export class RevalidateService {
  private readonly logger = new Logger(RevalidateService.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  async run(): Promise<void> {
    if (this.config.get("NODE_ENV", { infer: true }) === "test") return;
    const base = this.config.get("WEB_INTERNAL_URL", { infer: true });
    try {
      const response = await fetch(new URL("/internal/revalidate", base), {
        method: "POST",
        headers: { "x-revalidate-secret": this.config.get("REVALIDATE_SECRET", { infer: true }) },
        signal: AbortSignal.timeout(3000),
      });
      if (!response.ok) throw new Error(`status ${response.status}`);
    } catch (error) {
      // The edit is saved either way; pages also refresh on their own within five minutes.
      this.logger.warn(`Could not refresh the website: ${error instanceof Error ? error.message : error}`);
    }
  }
}
