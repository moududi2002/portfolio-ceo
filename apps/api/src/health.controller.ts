import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import type { Connection } from "mongoose";

@Controller("health")
export class HealthController {
  constructor(@InjectConnection() private readonly db: Connection) {}

  @Get()
  check() {
    if (this.db.readyState !== 1) throw new ServiceUnavailableException("Database is not connected");
    return { ok: true };
  }
}
