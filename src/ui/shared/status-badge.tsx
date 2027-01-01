import type { StorefrontStatus } from "@/modules/catalog/domain/product";
import { statusLabels } from "./labels";

const styles: Record<StorefrontStatus, string> = {
  available: "border border-line bg-raised text-ink",
  last_unit: "bg-gold text-black",
  sold: "bg-black text-white ring-1 ring-white/25",
  out_of_stock: "bg-silver text-black",
  hidden: "border border-dashed border-control text-muted",
};

export function StatusBadge({ status }: { status: StorefrontStatus }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}
