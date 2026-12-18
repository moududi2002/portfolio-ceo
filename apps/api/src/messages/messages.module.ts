import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Message, MessageSchema } from "./message.schema.js";
import { AdminMessagesController, PublicMessagesController } from "./messages.controller.js";

@Module({
  imports: [MongooseModule.forFeature([{ name: Message.name, schema: MessageSchema }])],
  controllers: [PublicMessagesController, AdminMessagesController],
})
export class MessagesModule {}
