import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { AdminContentController, PublicContentController } from "./content.controller.js";
import { contentModels } from "./content.models.js";
import { ContentService } from "./content.service.js";
import { RevalidateService } from "./revalidate.service.js";

@Module({
  imports: [MongooseModule.forFeature(contentModels)],
  controllers: [PublicContentController, AdminContentController],
  providers: [ContentService, RevalidateService],
  exports: [ContentService],
})
export class ContentModule {}
