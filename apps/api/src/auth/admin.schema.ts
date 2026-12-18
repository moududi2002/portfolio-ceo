import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

export const ADMIN_ID = "admin";

/** There is one admin. The fixed _id makes a second one impossible. */
@Schema({ collection: "admin", timestamps: true, versionKey: false })
export class Admin {
  @Prop({ type: String, default: ADMIN_ID, enum: [ADMIN_ID] })
  _id: string;

  @Prop({ type: String, required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ type: String, required: true })
  passwordHash: string;

  /** Raised on every password change, which signs out all other sessions. */
  @Prop({ type: Number, default: 1 })
  sessionVersion: number;
}

export const AdminSchema = SchemaFactory.createForClass(Admin);
