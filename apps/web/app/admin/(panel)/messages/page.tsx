import type { Metadata } from "next";
import { Inbox } from "@/components/admin/inbox";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return <Inbox />;
}
