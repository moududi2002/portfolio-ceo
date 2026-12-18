import "reflect-metadata";
import { createInterface } from "node:readline/promises";
import { createApp } from "../app.factory.js";
import { ContentService } from "../content/content.service.js";
import { RevalidateService } from "../content/revalidate.service.js";

// Replaces all website content with the starting content. Messages and the admin account stay.
const app = await createApp();
const prompt = createInterface({ input: process.stdin, output: process.stdout });
const sure = process.argv.includes("--yes") || (await prompt.question('This replaces ALL website content. Type "reset" to continue: ')) === "reset";
prompt.close();
if (sure) {
  await app.init();
  await app.get(ContentService).seed();
  await app.get(RevalidateService).run();
  console.log("Website content was reset.");
} else {
  console.log("Nothing was changed.");
}
await app.close();
