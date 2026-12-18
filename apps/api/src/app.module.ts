import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { ThrottlerModule } from "@nestjs/throttler";
import { AuthModule } from "./auth/auth.module.js";
import { type Env, validateEnv } from "./common/env.js";
import { ContentModule } from "./content/content.module.js";
import { HealthController } from "./health.controller.js";
import { MessagesModule } from "./messages/messages.module.js";
import { UploadsModule } from "./uploads/uploads.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        uri: config.get("MONGODB_URI", { infer: true }),
        serverSelectionTimeoutMS: 5000,
      }),
    }),
    ThrottlerModule.forRoot([{ limit: 20, ttl: 60_000 }]),
    AuthModule,
    ContentModule,
    MessagesModule,
    UploadsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
