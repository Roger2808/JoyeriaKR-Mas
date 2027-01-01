"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { storefrontStatus, type Product } from "@/modules/catalog/domain/product";
import { formatMoney } from "@/shared/domain/money";
import { ProductImage } from "@/ui/shared/product-image";
import { routes } from "@/ui/shared/site";
import { StatusBadge } from "@/ui/shared/status-badge";
import { useLiveQuery } from "@/ui/shared/use-live-query";
import { OrderButton } from "./order-button";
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
  const [imageIndex, setImageIndex] = useState(0);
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
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-2 sm:px-6 md:pb-20 md:pt-4">
        <Link href="/#catalogo" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> Catálogo
        </Link>
        <div className="mt-2 grid gap-6 md:grid-cols-2 md:gap-8 lg:gap-16">
          <div>
            <ProductImage
              src={product.images[imageIndex] ?? product.images[0]}
              alt={product.name}
              eager
              className="aspect-square w-full rounded-lg"
            />
            {product.images.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {product.images.map((image, index) => (
                  <button
                    key={image}
                    type="button"
                    aria-label={`Ver foto ${index + 1}`}
                    aria-pressed={index === imageIndex}
                    onClick={() => setImageIndex(index)}
                    className="overflow-hidden rounded-md border-2 border-transparent aria-pressed:border-gold"
                  >
                    <ProductImage src={image} alt="" className="size-20" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="md:pt-6">
            <StatusBadge status={status} />
            <h1 className="mt-3 font-display text-3xl min-[390px]:text-4xl leading-tight sm:text-5xl">{product.name}</h1>
            <p className="mt-4 text-3xl font-semibold tabular-nums">{formatMoney(product.price)}</p>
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
          <section className="mt-12 md:mt-20">
            <h2 className="font-display text-2xl sm:text-3xl">También te puede gustar</h2>
            <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
      {/* On phones the order button stays within thumb reach. */}
      <div className="sticky bottom-0 z-10 flex items-center gap-4 border-t border-line bg-page px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:hidden">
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
