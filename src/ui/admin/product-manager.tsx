"use client";

import { Eye, EyeOff, Pencil, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { getClient } from "@/composition/client";
import { profitMargin, storefrontStatus, unitProfit, type Product } from "@/modules/catalog/domain/product";
import { formatMoney } from "@/shared/domain/money";
import { normalizeText, pieces } from "@/ui/shared/labels";
import { Modal } from "@/ui/shared/modal";
import { ProductImage } from "@/ui/shared/product-image";
import { routes } from "@/ui/shared/site";
import { StatusBadge } from "@/ui/shared/status-badge";
import { useLiveQuery } from "@/ui/shared/use-live-query";
import { PageTitle } from "./admin-shell";
import { ErrorText } from "./error-text";
import { ProductForm } from "./product-form";
import { useAction } from "./use-action";

export function ProductManager() {
  const products = useLiveQuery((app) => app.catalog.listProducts(), []);
  const categories = useLiveQuery((app) => app.catalog.listCategories(), []);
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const { error, run } = useAction();

  const categoryName = new Map(categories.map((category) => [category.id, category.name]));
  const term = normalizeText(search.trim());
  const visible = products
    .filter((product) => !categoryId || product.categoryId === categoryId)
    .filter((product) => normalizeText(`${product.name} ${product.code}`).includes(term));

  return (
    <>
      <PageTitle title="Productos" wide>
        <Link href={routes.categories} className="btn-quiet lg:hidden">
          Categorías
        </Link>
        <button type="button" className="btn-gold whitespace-nowrap" onClick={() => setEditing("new")}>
          <Plus className="size-4" aria-hidden /> Agregar producto
        </button>
      </PageTitle>
      <div className="grid gap-2 sm:grid-cols-[1fr_14rem]">
        <label className="relative">
          <span className="sr-only">Buscar producto</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nombre o código" className="field pl-9" />
        </label>
        <select aria-label="Categoría" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="field">
          <option value="">Todas las categorías</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <ErrorText>{error}</ErrorText>

      <div className="panel mt-4 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="table-head">
            <tr>
              <th className="py-3 pl-4 font-medium">Producto</th>
              <th className="px-3 text-right font-medium max-md:hidden">Costo</th>
              <th className="px-3 text-right font-medium max-sm:hidden">Precio</th>
              <th className="px-3 text-right font-medium max-md:hidden">Ganancia</th>
              <th className="px-3 text-right font-medium max-sm:hidden">Piezas</th>
              <th className="px-3 font-medium max-sm:hidden">En la página</th>
              <th className="w-24">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visible.map((product) => (
              <tr key={product.id}>
                <td className="py-3 pl-4">
                  <div className="flex items-center gap-3">
                    <ProductImage src={product.images[0]} alt="" className="size-12 shrink-0 rounded-md" />
                    <div className="min-w-0">
                      <p className="font-medium">{product.name}</p>
                      <p className="text-muted max-sm:hidden">
                        {product.code}, {categoryName.get(product.categoryId)}
                      </p>
                      <p className="mt-0.5 text-muted sm:hidden">
                        {product.code}, {formatMoney(product.price)}, {pieces(product.stock)}
                      </p>
                      <div className="mt-1.5 sm:hidden">
                        <StatusBadge status={storefrontStatus(product)} />
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-3 text-right tabular-nums text-muted max-md:hidden">{formatMoney(product.cost)}</td>
                <td className="px-3 text-right font-medium tabular-nums max-sm:hidden">{formatMoney(product.price)}</td>
                <td className="px-3 text-right tabular-nums max-md:hidden">
                  {formatMoney(unitProfit(product))}{" "}
                  <span className="text-muted">({Math.round(profitMargin(product) * 100)}%)</span>
                </td>
                <td className="px-3 text-right tabular-nums max-sm:hidden">{product.stock}</td>
                <td className="px-3 max-sm:hidden">
                  <StatusBadge status={storefrontStatus(product)} />
                </td>
                <td className="pr-1">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="btn-icon"
                      aria-pressed={product.webVisible}
                      aria-label={`Visible en la página: ${product.name}`}
                      title={product.webVisible ? "Ocultar de la página" : "Mostrar en la página"}
                      onClick={() => run(() => getClient().container.catalog.setWebVisibility(product.id, !product.webVisible))}
                    >
                      {product.webVisible ? <Eye className="size-4.5" aria-hidden /> : <EyeOff className="size-4.5 text-muted" aria-hidden />}
                    </button>
                    <button type="button" className="btn-icon" aria-label={`Editar ${product.name}`} title="Editar" onClick={() => setEditing(product)}>
                      <Pencil className="size-4" aria-hidden />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 && <p className="py-10 text-center text-muted">Ningún producto coincide con la búsqueda.</p>}
      </div>

      {editing && (
        <Modal title={editing === "new" ? "Agregar producto" : "Editar producto"} onClose={() => setEditing(null)}>
          <ProductForm product={editing === "new" ? null : editing} categories={categories} onDone={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}
