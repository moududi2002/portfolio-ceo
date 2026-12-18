import type { Metadata } from "next";
import { AccountForm } from "@/components/admin/account-form";
import { getAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  return <AccountForm email={(await getAdmin())?.email ?? ""} />;
}
