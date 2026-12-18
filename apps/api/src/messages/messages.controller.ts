import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import { contactSchema } from "@portfolio/content";
import type { Model } from "mongoose";
import { z } from "zod";
import { AdminGuard } from "../auth/admin.guard.js";
import { ObjectIdPipe } from "../common/object-id.pipe.js";
import { parseOrThrow } from "../common/validation.js";
import { Message } from "./message.schema.js";

@Controller("public/messages")
export class PublicMessagesController {
  constructor(@InjectModel(Message.name) private readonly messages: Model<Message>) {}

  @Post()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 4, ttl: 10 * 60_000 } })
  async send(@Body() body: unknown) {
    const { website, ...message } = parseOrThrow(contactSchema, body);
    // Bots fill in the hidden field. Answer as usual, but keep nothing.
    if (!website) await this.messages.create(message);
    return { ok: true };
  }
}

@Controller("admin/messages")
@UseGuards(AdminGuard)
export class AdminMessagesController {
  constructor(@InjectModel(Message.name) private readonly messages: Model<Message>) {}

  @Get()
  async list() {
    const rows = await this.messages.find().sort({ createdAt: -1 }).limit(500).lean();
    return rows.map(({ _id, ...row }) => ({ ...row, id: String(_id) }));
  }

  @Get("unread")
  async unread() {
    return { count: await this.messages.countDocuments({ read: false }) };
  }

  @Patch(":id")
  @HttpCode(204)
  async mark(@Param("id", ObjectIdPipe) id: string, @Body() body: unknown) {
    const { read } = parseOrThrow(z.object({ read: z.boolean() }), body);
    const { matchedCount } = await this.messages.updateOne({ _id: id }, { $set: { read } });
    if (!matchedCount) throw new NotFoundException("This message no longer exists");
  }

  @Delete(":id")
  @HttpCode(204)
  async remove(@Param("id", ObjectIdPipe) id: string) {
    const { deletedCount } = await this.messages.deleteOne({ _id: id });
    if (!deletedCount) throw new NotFoundException("This message no longer exists");
  }
}
