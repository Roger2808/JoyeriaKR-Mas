import type { Metadata } from "next";
import { Dashboard } from "@/ui/admin/dashboard";

export const metadata: Metadata = { title: "Resumen" };

export default function Page() {
  return <Dashboard />;
}
