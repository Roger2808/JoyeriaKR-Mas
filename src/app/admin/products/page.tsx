import type { Metadata } from "next";
import { ProductManager } from "@/ui/admin/product-manager";

export const metadata: Metadata = { title: "Productos" };

export default function Page() {
  return <ProductManager />;
}
