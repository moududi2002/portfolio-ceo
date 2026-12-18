import "reflect-metadata";
import { createInterface } from "node:readline/promises";
import { createApp } from "../app.factory.js";
import { AuthService, newPasswordSchema } from "../auth/auth.service.js";

const prompt = createInterface({ input: process.stdin, output: process.stdout });
const password = await prompt.question("New admin password (at least 10 characters): ");
prompt.close();

const checked = newPasswordSchema.safeParse(password);
if (!checked.success) {
  console.error(checked.error.issues[0]?.message);
  process.exit(1);
}
const app = await createApp();
await app.init();
console.log(`Password changed for ${await app.get(AuthService).resetPassword(checked.data)}. All browsers were signed out.`);
await app.close();
