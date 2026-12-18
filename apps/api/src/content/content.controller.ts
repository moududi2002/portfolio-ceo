import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, UseGuards } from "@nestjs/common";
import { AdminGuard } from "../auth/admin.guard.js";
import { ObjectIdPipe } from "../common/object-id.pipe.js";
import { ContentService } from "./content.service.js";

@Controller("public/content")
export class PublicContentController {
  constructor(private readonly content: ContentService) {}

  @Get()
  all() {
    return this.content.publicContent();
  }
}

@Controller("admin")
@UseGuards(AdminGuard)
export class AdminContentController {
  constructor(private readonly content: ContentService) {}

  @Get("counts")
  counts() {
    return this.content.counts();
  }

  @Get("site")
  site() {
    return this.content.getSite();
  }

  @Put("site")
  updateSite(@Body() body: unknown) {
    return this.content.updateSite(body);
  }

  @Get("content/:key")
  list(@Param("key") key: string) {
    return this.content.list(key);
  }

  @Post("content/:key")
  create(@Param("key") key: string, @Body() body: unknown) {
    return this.content.create(key, body);
  }

  @Put("content/:key/order")
  @HttpCode(204)
  reorder(@Param("key") key: string, @Body() body: unknown) {
    return this.content.reorder(key, body);
  }

  @Put("content/:key/:id")
  update(@Param("key") key: string, @Param("id", ObjectIdPipe) id: string, @Body() body: unknown) {
    return this.content.update(key, id, body);
  }

  @Delete("content/:key/:id")
  @HttpCode(204)
  remove(@Param("key") key: string, @Param("id", ObjectIdPipe) id: string) {
    return this.content.remove(key, id);
  }
}
