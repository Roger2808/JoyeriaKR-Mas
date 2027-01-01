"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import type { Category } from "@/modules/catalog/domain/category";
import type { Product } from "@/modules/catalog/domain/product";
import { normalizeText, pieces } from "@/ui/shared/labels";
import { useLiveQuery } from "@/ui/shared/use-live-query";
import { ProductImage } from "@/ui/shared/product-image";
import { CategoryPills } from "@/ui/shared/category-pills";
import { ProductCard } from "./product-card";

type Order = "featured" | "price_asc" | "price_desc";

export function CatalogBrowser({
  initialProducts,
  initialCategories,
}: {
  initialProducts: Product[];
  initialCategories: Category[];
}) {
  const products = useLiveQuery((app) => app.catalog.listStorefront(), initialProducts);
  const categories = useLiveQuery((app) => app.catalog.listCategories(), initialCategories);
  const [categoryId, setCategoryId] = useState("");
  const [order, setOrder] = useState<Order>("featured");
  const [search, setSearch] = useState("");

  const term = normalizeText(search.trim());
  const results = products
    .filter((product) => !categoryId || product.categoryId === categoryId)
    .filter((product) => normalizeText(`${product.name} ${product.code}`).includes(term))
    .sort((a, b) => {
      if (order === "price_asc") return a.price - b.price;
      if (order === "price_desc") return b.price - a.price;
      return Number(b.featured) - Number(a.featured);
    });

  const clear = () => {
    setCategoryId("");
    setSearch("");
  };

  const chooseFromShowcase = (id: string) => {
    setCategoryId(id);
    document.getElementById("catalogo")?.scrollIntoView();
  };

  // The pills follow the shopper down the page; a new filter starts from its first result.
  const chooseFromPills = (id: string) => {
    setCategoryId(id);
    const list = document.getElementById("resultados");
    if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView();
  };

  return (
    <>
      <section aria-label="Categorías" className="mx-auto max-w-7xl pt-10 sm:pt-16">
        <ul className="gutter flex snap-x snap-mandatory scroll-px-4 gap-3 sm:scroll-px-6 overflow-x-auto overscroll-x-contain [scrollbar-width:none] sm:gap-5 lg:grid lg:grid-cols-4">
          {categories
            .filter((category) => products.some((product) => product.categoryId === category.id))
            .slice(0, 4)
            .map((category) => {
              const inCategory = products.filter((product) => product.categoryId === category.id);
              // Studio-lit photos sit better side by side than the hand-held ones.
              const cover = inCategory.find((product) => !product.featured) ?? inCategory[0];
              return (
                <li key={category.id} className="w-[42vw] max-w-64 shrink-0 snap-start lg:w-auto lg:max-w-none">
                  <button type="button" onClick={() => chooseFromShowcase(category.id)} className="press group block w-full text-left">
                    <span className="block overflow-hidden rounded-2xl">
                      <ProductImage src={cover.images[0]} alt="" className="zoom aspect-[3/4] w-full" />
                    </span>
                    <span className="display mt-3 block text-xl sm:text-2xl">{category.name}</span>
                    <span className="mt-0.5 block text-sm text-muted">{pieces(inCategory.length)}</span>
                  </button>
                </li>
              );
            })}
        </ul>
      </section>

      <section id="catalogo" className="mx-auto max-w-7xl gutter pb-16 pt-14 sm:pb-24 sm:pt-24">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="display text-4xl sm:text-5xl">Catálogo</h2>
          <div className="grid grid-cols-[1fr_auto] gap-2 sm:flex">
            <label className="relative sm:w-64">
              <span className="sr-only">Buscar producto</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Nombre o código"
                enterKeyHint="search"
                className="field pl-10"
              />
            </label>
            <select
              aria-label="Ordenar"
              value={order}
              onChange={(event) => setOrder(event.target.value as Order)}
              className="field w-auto"
            >
              <option value="featured">Destacados</option>
              <option value="price_asc">Menor precio</option>
              <option value="price_desc">Mayor precio</option>
            </select>
          </div>
        </div>

        <div className="bar-page sticky top-[calc(4rem+env(safe-area-inset-top))] z-10 -mx-4 mt-4 sm:-mx-6">
          <CategoryPills categories={categories} value={categoryId} onChange={chooseFromPills} className="px-4 py-3 sm:px-6" />
        </div>

        <p id="resultados" className="mt-3 scroll-mt-36 text-sm text-muted" role="status">
          {pieces(results.length)}
        </p>

        {results.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="text-lg">No encontramos piezas con esos filtros.</p>
            <button type="button" onClick={clear} className="btn-quiet mt-4">
              Ver todo el catálogo
            </button>
          </div>
        )}
      </section>
    </>
  );
}
