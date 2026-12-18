import { ConfigService } from "@nestjs/config";
import { createApp } from "./app.factory.js";
import type { Env } from "./common/env.js";

try {
  const app = await createApp();
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  await app.listen(config.get("PORT", { infer: true }), config.get("HOST", { infer: true }));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
