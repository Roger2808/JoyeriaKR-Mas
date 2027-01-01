"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import type { Category } from "@/modules/catalog/domain/category";
import type { Finish, Product } from "@/modules/catalog/domain/product";
import { finishLabels, normalizeText, pieces } from "@/ui/shared/labels";
import { useLiveQuery } from "@/ui/shared/use-live-query";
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
  const [finish, setFinish] = useState<Finish | "">("");
  const [order, setOrder] = useState<Order>("featured");
  const [search, setSearch] = useState("");

  const term = normalizeText(search.trim());
  const results = products
    .filter((product) => !categoryId || product.categoryId === categoryId)
    .filter((product) => !finish || product.finish === finish)
    .filter((product) => normalizeText(`${product.name} ${product.code}`).includes(term))
    .sort((a, b) => {
      if (order === "price_asc") return a.price - b.price;
      if (order === "price_desc") return b.price - a.price;
      return Number(b.featured) - Number(a.featured);
    });

  const clear = () => {
    setCategoryId("");
    setFinish("");
    setSearch("");
  };

  const chooseFromShowcase = (id: string) => {
    setCategoryId(id);
    document.getElementById("catalogo")?.scrollIntoView();
  };

  return (
    <>
      <section aria-label="Categorías" className="mx-auto max-w-7xl px-4 sm:px-6">
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories
            .filter((category) => products.some((product) => product.categoryId === category.id))
            .slice(0, 4)
            .map((category) => {
              const inCategory = products.filter((product) => product.categoryId === category.id);
              // Prefer a studio-lit photo so the white label stays readable.
              const cover = inCategory.find((product) => !product.featured) ?? inCategory[0];
              return (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => chooseFromShowcase(category.id)}
                    className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-black text-left"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cover.images[0]}
                      alt=""
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/70 to-transparent px-4 pb-3 pt-12 font-display text-xl text-white sm:text-2xl">
                      {category.name}
                    </span>
                  </button>
                </li>
              );
            })}
        </ul>
      </section>

      <section id="catalogo" className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="font-display text-3xl sm:text-4xl">Catálogo</h2>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <label className="relative col-span-2 sm:w-64">
              <span className="sr-only">Buscar producto</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por nombre o código"
                className="field pl-9"
              />
            </label>
            <select
              aria-label="Acabado"
              value={finish}
              onChange={(event) => setFinish(event.target.value as Finish | "")}
              className="field sm:w-auto"
            >
              <option value="">Todo acabado</option>
              <option value="gold">{finishLabels.gold}</option>
              <option value="silver">{finishLabels.silver}</option>
            </select>
            <select
              aria-label="Ordenar"
              value={order}
              onChange={(event) => setOrder(event.target.value as Order)}
              className="field sm:w-auto"
            >
              <option value="featured">Destacados</option>
              <option value="price_asc">Menor precio</option>
              <option value="price_desc">Mayor precio</option>
            </select>
          </div>
        </div>

        <div className="-mx-4 mt-6 flex gap-6 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
          {[{ id: "", name: "Todo" }, ...categories].map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={categoryId === category.id}
              onClick={() => setCategoryId(category.id)}
              className="min-h-11 shrink-0 border-b-2 border-transparent text-muted hover:text-ink aria-pressed:border-gold aria-pressed:font-semibold aria-pressed:text-ink"
            >
              {category.name}
            </button>
          ))}
        </div>

        <p className="mt-4 text-sm text-muted" role="status">
          {pieces(results.length)}
        </p>

        {results.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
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
