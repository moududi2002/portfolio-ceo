import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center bg-mist px-5 py-12">
      <div className="w-full max-w-md">
        <h1 className="text-title font-medium">Website admin</h1>
        <p className="mt-2 mb-8 text-soft">Sign in to edit the website.</p>
        <LoginForm />
      </div>
    </main>
  );
}
