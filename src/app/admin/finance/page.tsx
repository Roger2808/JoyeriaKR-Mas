import type { Metadata } from "next";
import { FinanceBoard } from "@/ui/admin/finance-board";

export const metadata: Metadata = { title: "Finanzas" };

export default function Page() {
  return <FinanceBoard />;
}
