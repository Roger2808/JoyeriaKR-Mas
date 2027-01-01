"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { storefrontStatus, type Product } from "@/modules/catalog/domain/product";
import { formatMoney } from "@/shared/domain/money";
import { finishLabels } from "@/ui/shared/labels";
import { ProductImage } from "@/ui/shared/product-image";
import { routes } from "@/ui/shared/site";
import { StatusBadge } from "@/ui/shared/status-badge";
import { useLiveQuery } from "@/ui/shared/use-live-query";
import { OrderButton } from "./order-button";
import { ProductCard } from "./product-card";

export function ProductDetail({
  slug,
  initialProduct,
  initialRelated,
}: {
  slug: string;
  initialProduct: Product | null;
  initialRelated: Product[];
}) {
  const [imageIndex, setImageIndex] = useState(0);
  const { product, related, ready } = useLiveQuery(
    async (app) => {
      const found = await app.catalog.findOnStorefront(slug);
      const all = await app.catalog.listStorefront();
      return { product: found, related: pickRelated(all, found), ready: true };
    },
    { product: initialProduct, related: initialRelated, ready: initialProduct !== null },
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
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6">
      <Link href="/#catalogo" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Catálogo
      </Link>
      <div className="mt-2 grid gap-8 md:grid-cols-2 lg:gap-16">
        <div>
          <ProductImage
            src={product.images[imageIndex] ?? product.images[0]}
            alt={product.name}
            eager
            className="aspect-square w-full rounded-lg"
          />
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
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
          <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-3xl font-semibold tabular-nums">{formatMoney(product.price)}</p>
          <p className="mt-6 max-w-prose text-lg leading-relaxed text-muted">{product.description}</p>
          <dl className="mt-6 flex gap-10 border-y border-line py-4 text-sm">
            <div>
              <dt className="text-muted">Acabado</dt>
              <dd className="mt-1 font-semibold">{finishLabels[product.finish]}</dd>
            </div>
            <div>
              <dt className="text-muted">Código</dt>
              <dd className="mt-1 font-semibold">{product.code}</dd>
            </div>
          </dl>
          <div className="mt-8">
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
        <section className="mt-20">
          <h2 className="font-display text-2xl sm:text-3xl">También te puede gustar</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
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
