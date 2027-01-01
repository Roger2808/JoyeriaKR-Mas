import Link from "next/link";
import { storefrontStatus, type Product } from "@/modules/catalog/domain/product";
import { formatMoney } from "@/shared/domain/money";
import { finishLabels } from "@/ui/shared/labels";
import { ProductImage } from "@/ui/shared/product-image";
import { routes } from "@/ui/shared/site";
import { StatusBadge } from "@/ui/shared/status-badge";
import { OrderButton } from "./order-button";

export function ProductCard({ product }: { product: Product }) {
  const status = storefrontStatus(product);
  return (
    <article className="flex min-w-0 flex-col">
      <Link href={routes.product(product.slug)} className="group block">
        <div className="relative overflow-hidden rounded-lg">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className={`aspect-square w-full transition-transform duration-500 group-hover:scale-[1.04] ${
              product.stock === 0 ? "opacity-55 grayscale" : ""
            }`}
          />
          {status !== "available" && (
            <div className="absolute left-2 top-2">
              <StatusBadge status={status} />
            </div>
          )}
        </div>
        <h3 className="mt-3 leading-snug group-hover:underline group-hover:underline-offset-4">
          {product.name}
        </h3>
      </Link>
      <div className="mb-3 mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-1">
        <p className="text-lg font-semibold tabular-nums">{formatMoney(product.price)}</p>
        <p className="text-sm text-muted">{finishLabels[product.finish]}</p>
      </div>
      <OrderButton product={product} compact />
    </article>
  );
}
