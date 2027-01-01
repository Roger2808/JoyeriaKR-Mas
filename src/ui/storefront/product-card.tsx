import Link from "next/link";
import { storefrontStatus, type Product } from "@/modules/catalog/domain/product";
import { formatMoney } from "@/shared/domain/money";
import { ProductImage } from "@/ui/shared/product-image";
import { routes } from "@/ui/shared/site";
import { StatusBadge } from "@/ui/shared/status-badge";
import { OrderButton } from "./order-button";

export function ProductCard({ product }: { product: Product }) {
  const status = storefrontStatus(product);
  return (
    <article className="min-w-0">
      <Link href={routes.product(product.slug)} className="press group block">
        <div className="relative overflow-hidden rounded-2xl">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className={`zoom aspect-[4/5] w-full ${product.stock === 0 ? "opacity-55 grayscale" : ""}`}
          />
          {status !== "available" && (
            <div className="absolute left-2.5 top-2.5">
              <StatusBadge status={status} />
            </div>
          )}
        </div>
      </Link>
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-[0.9375rem] leading-snug">
            <Link href={routes.product(product.slug)} className="hover:underline hover:underline-offset-4">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 font-semibold tabular-nums">{formatMoney(product.price)}</p>
        </div>
        <OrderButton product={product} compact />
      </div>
    </article>
  );
}
