import type { Metadata } from "next";
import { AdminShell } from "@/ui/admin/admin-shell";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s | Panel KR" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
