import type { Metadata } from "next";
import { PointOfSale } from "@/ui/admin/point-of-sale";

export const metadata: Metadata = { title: "Punto de venta" };

export default function Page() {
  return <PointOfSale />;
}
