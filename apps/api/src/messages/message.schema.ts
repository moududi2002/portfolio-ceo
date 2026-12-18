import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

@Schema({ collection: "messages", timestamps: true, versionKey: false })
export class Message {
  @Prop({ type: String, required: true }) name: string;
  @Prop({ type: String, required: true }) email: string;
  @Prop({ type: String, default: "" }) subject: string;
  @Prop({ type: String, required: true }) message: string;
  @Prop({ type: Boolean, default: false, index: true }) read: boolean;
  createdAt: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);
MessageSchema.index({ createdAt: -1 });
