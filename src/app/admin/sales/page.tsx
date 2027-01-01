import type { Metadata } from "next";
import { SalesHistory } from "@/ui/admin/sales-history";

export const metadata: Metadata = { title: "Ventas" };

export default function Page() {
  return <SalesHistory />;
}
