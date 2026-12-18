import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MotionRoot } from "@/components/motion-root";
import { ToastProvider } from "@/components/admin/toast";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <MotionRoot>
      <ToastProvider>{children}</ToastProvider>
    </MotionRoot>
  );
}
