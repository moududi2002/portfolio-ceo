import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(120),
  email: z.email("Enter a valid email address").max(200),
  subject: z.string().trim().max(200).default(""),
  message: z.string().trim().min(10, "Write at least 10 characters").max(5000, "Keep the message under 5000 characters"),
  /** Hidden from people. Only bots fill it in. */
  website: z.string().max(500).default(""),
});
export type ContactInput = z.input<typeof contactSchema>;
