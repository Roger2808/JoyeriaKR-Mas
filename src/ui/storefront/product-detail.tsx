"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { storefrontStatus, type Product } from "@/modules/catalog/domain/product";
import { formatMoney } from "@/shared/domain/money";
import { routes } from "@/ui/shared/site";
import { StatusBadge } from "@/ui/shared/status-badge";
import { useLiveQuery } from "@/ui/shared/use-live-query";
import { OrderButton } from "./order-button";
import { PhotoGallery } from "./photo-gallery";
import { ProductCard } from "./product-card";

export function ProductDetail({
  slug,
  initialProduct,
  initialCategoryName,
  initialRelated,
}: {
  slug: string;
  initialProduct: Product | null;
  initialCategoryName: string;
  initialRelated: Product[];
}) {
  const { product, categoryName, related, ready } = useLiveQuery(
    async (app) => {
      const found = await app.catalog.findOnStorefront(slug);
      const all = await app.catalog.listStorefront();
      const categories = await app.catalog.listCategories();
      const categoryName = categories.find((category) => category.id === found?.categoryId)?.name ?? "";
      return { product: found, categoryName, related: pickRelated(all, found), ready: true };
    },
    { product: initialProduct, categoryName: initialCategoryName, related: initialRelated, ready: initialProduct !== null },
    slug,
  );

  if (!product) {
    return (
      <div className="mx-auto min-h-[50dvh] max-w-7xl px-4 py-24 text-center">
        {ready && (
          <>
            <h1 className="font-display text-3xl">Esta pieza ya no está en la página</h1>
            <Link href={routes.home} className="btn-solid mt-6">
              Ver el catálogo
            </Link>
          </>
        )}
      </div>
    );
  }

  const status = storefrontStatus(product);
  return (
    <div>
      <div className="mx-auto gutter max-w-7xl pb-14 pt-1 md:pb-24 md:pt-4">
        <Link href="/#catalogo" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> Catálogo
        </Link>
        <div className="mt-1 grid gap-6 md:mt-2 md:grid-cols-[1.15fr_1fr] md:gap-10 lg:gap-20">
          <div className="-mx-4 min-w-0 sm:-mx-6 md:mx-0">
            <PhotoGallery images={product.images} name={product.name} />
          </div>
          <div className="md:sticky md:top-24 md:self-start">
            <StatusBadge status={status} />
            <h1 className="mt-3 display text-4xl sm:text-5xl lg:text-6xl">{product.name}</h1>
            <p className="mt-4 text-2xl font-semibold tabular-nums md:text-3xl">{formatMoney(product.price)}</p>
            <dl className="mt-6 flex gap-10 border-y border-line py-4 text-sm">
              <div>
                <dt className="text-muted">Categoría</dt>
                <dd className="mt-1 font-semibold">{categoryName}</dd>
              </div>
              <div>
                <dt className="text-muted">Código</dt>
                <dd className="mt-1 break-all font-semibold">{product.code}</dd>
              </div>
            </dl>
            <div className="mt-8 max-md:hidden">
              <OrderButton product={product} />
              {product.stock > 0 && (
                <p className="mt-3 text-sm text-muted">
                  Se abre WhatsApp con el producto y el mensaje listos para enviar.
                </p>
              )}
            </div>
          </div>
        </div>
        {related.length > 0 && (
          <section className="mt-14 md:mt-24">
            <h2 className="display text-3xl sm:text-4xl">También te puede gustar</h2>
            <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
      {/* On phones the order button stays within thumb reach. */}
      <div className="sticky bottom-0 z-10 flex items-center gap-4 bar-page gutter border-t border-line pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:hidden">
        <p className="shrink-0 text-xl font-semibold tabular-nums">{formatMoney(product.price)}</p>
        <div className="flex min-w-0 flex-1 justify-end">
          <OrderButton product={product} />
        </div>
      </div>
    </div>
  );
}

function pickRelated(all: Product[], product: Product | null): Product[] {
  if (!product) return [];
  const score = (item: Product) => Number(item.categoryId === product.categoryId);
  return all
    .filter((item) => item.id !== product.id && item.stock > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 4);
}
