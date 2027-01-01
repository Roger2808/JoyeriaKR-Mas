import type { Metadata } from "next";
import { CategoryManager } from "@/ui/admin/category-manager";

export const metadata: Metadata = { title: "Categorías" };

export default function Page() {
  return <CategoryManager />;
}
