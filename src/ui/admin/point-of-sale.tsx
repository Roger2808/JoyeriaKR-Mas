"use client";

import { Check, Minus, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { getClient } from "@/composition/client";
import type { DepletedDisplay, Product } from "@/modules/catalog/domain/product";
import { saleTotal, type PaymentMethod, type Sale } from "@/modules/sales/domain/sale";
import { formatMoney, fromQuetzales } from "@/shared/domain/money";
import { depletedLabels, normalizeText, paymentLabels, pieces } from "@/ui/shared/labels";
import { CategoryPills } from "@/ui/shared/category-pills";
import { Modal } from "@/ui/shared/modal";
import { ProductImage } from "@/ui/shared/product-image";
import { useLiveQuery } from "@/ui/shared/use-live-query";
import { PageTitle } from "./admin-shell";
import { ErrorText } from "./error-text";
import { useAction } from "./use-action";

const paymentMethods = Object.keys(paymentLabels) as PaymentMethod[];

export function PointOfSale() {
  const products = useLiveQuery((app) => app.catalog.listProducts(), []);
  const categories = useLiveQuery((app) => app.catalog.listCategories(), []);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [categoryId, setCategoryId] = useState("");
  const [search, setSearch] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("cash");
  const [received, setReceived] = useState("");
  const [completed, setCompleted] = useState<{ sale: Sale; depletedIds: string[] } | null>(null);
  const [ticketOpen, setTicketOpen] = useState(false);
  const { error, run } = useAction();

  const term = normalizeText(search.trim());
  const visible = products
    .filter((product) => !categoryId || product.categoryId === categoryId)
    .filter((product) => normalizeText(`${product.name} ${product.code}`).includes(term));
  const ticket = products
    .filter((product) => quantities[product.id] > 0)
    .map((product) => ({ product, quantity: quantities[product.id] }));
  const total = ticket.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  const units = ticket.reduce((sum, { quantity }) => sum + quantity, 0);
  const receivedMoney = fromQuetzales(Number(received) || 0);

  const change = (product: Product, by: number) =>
    setQuantities((current) => ({
      ...current,
      [product.id]: Math.min(product.stock, Math.max(0, (current[product.id] ?? 0) + by)),
    }));

  const charge = () =>
    run(async () => {
      const result = await getClient().container.sales.registerSale(
        ticket.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        payment,
      );
      setCompleted({ sale: result.sale, depletedIds: result.depletedProductIds });
      setQuantities({});
      setReceived("");
      setTicketOpen(false);
    });

  // Shown beside the products on desktop and inside a bottom sheet on phones.
  // Each copy needs its own radio group name.
  const renderTicket = (radioName: string) => (
    <>
      {ticket.length === 0 ? (
        <p className="py-8 text-sm text-muted">Toca un producto para agregarlo.</p>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {ticket.map(({ product, quantity }) => (
            <li key={product.id} className="py-3">
              <div className="flex justify-between gap-3 text-sm">
                <span>{product.name}</span>
                <span className="font-semibold tabular-nums">{formatMoney(product.price * quantity)}</span>
              </div>
              <div className="-ml-3 mt-1 flex items-center">
                <button type="button" className="btn-icon" aria-label={`Quitar una pieza de ${product.name}`} onClick={() => change(product, -1)}>
                  <Minus className="size-4" aria-hidden />
                </button>
                <span className="w-6 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                <button type="button" className="btn-icon disabled:opacity-35" disabled={quantity >= product.stock} aria-label={`Agregar una pieza de ${product.name}`} onClick={() => change(product, 1)}>
                  <Plus className="size-4" aria-hidden />
                </button>
                <button type="button" className="btn-icon ml-auto text-muted" aria-label={`Eliminar ${product.name} de la venta`} onClick={() => change(product, -quantity)}>
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <fieldset className="mt-2 border-t border-line pt-4">
        <legend className="sr-only">Forma de pago</legend>
        <div className="grid grid-cols-3 gap-1 rounded-full bg-surface p-1">
          {paymentMethods.map((method) => (
            <label key={method} className="flex min-h-11 items-center justify-center rounded-full text-xs has-checked:bg-solid has-checked:font-semibold has-checked:text-on-solid has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold-ink">
              <input type="radio" name={radioName} className="sr-only" checked={payment === method} onChange={() => setPayment(method)} />
              {paymentLabels[method]}
            </label>
          ))}
        </div>
      </fieldset>
      {payment === "cash" && ticket.length > 0 && (
        <div className="mt-4 grid grid-cols-2 items-end gap-3 text-sm">
          <label>
            <span className="mb-1 block text-muted">Recibido (Q)</span>
            <input type="number" inputMode="decimal" min="0" step="0.01" value={received} onChange={(e) => setReceived(e.target.value)} className="field" />
          </label>
          <p className="pb-2 text-right">
            <span className="block text-muted">{received && receivedMoney < total ? "Falta" : "Cambio"}</span>
            <span className="text-lg font-semibold tabular-nums">
              {received ? formatMoney(Math.abs(receivedMoney - total)) : "Q0"}
            </span>
          </p>
        </div>
      )}
      <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
        <span>Total</span>
        <span className="text-2xl font-semibold tabular-nums">{formatMoney(total)}</span>
      </div>
      <div className="mt-4 space-y-3">
        <ErrorText>{error}</ErrorText>
        <button type="button" className="btn-gold w-full" disabled={ticket.length === 0} onClick={charge}>
          Cobrar {total > 0 && formatMoney(total)}
        </button>
      </div>
    </>
  );

  return (
    <>
      <PageTitle title="Punto de venta" />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section aria-label="Productos" className={units > 0 ? "max-lg:pb-16" : ""}>
          <div>
            <label className="relative block">
              <span className="sr-only">Buscar producto</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nombre o código" className="field pl-10" />
            </label>
            <CategoryPills categories={categories} value={categoryId} onChange={setCategoryId} className="-mx-4 mt-3 px-4 sm:mx-0 sm:px-0" />
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {visible.map((product) => {
              const chosen = quantities[product.id] ?? 0;
              const left = product.stock - chosen;
              return (
                <li key={product.id}>
                  <button
                    type="button"
                    disabled={left <= 0}
                    onClick={() => change(product, 1)}
                    className={`press panel relative flex h-full w-full flex-col overflow-hidden text-left hover:border-gold-ink ${
                      chosen > 0 ? "border-gold ring-1 ring-gold" : "disabled:opacity-50"
                    }`}
                  >
                    <ProductImage src={product.images[0]} alt="" className="aspect-square w-full" />
                    {chosen > 0 && (
                      <span className="absolute right-2 top-2 grid h-7 min-w-7 place-items-center rounded-full bg-gold px-2 text-sm font-semibold tabular-nums text-black">
                        {chosen}
                      </span>
                    )}
                    <span className="flex flex-1 flex-col p-3">
                      <span className="text-sm leading-snug">{product.name}</span>
                      <span className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-2">
                        <span className="font-semibold tabular-nums">{formatMoney(product.price)}</span>
                        <span className="text-xs text-muted">{left > 0 ? pieces(left) : "Sin piezas"}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {visible.length === 0 && <p className="py-10 text-center text-muted">Ningún producto coincide con la búsqueda.</p>}
        </section>

        <section aria-label="Venta actual" className="panel p-4 max-lg:hidden lg:sticky lg:top-6">
          <h2 className="font-semibold">Venta actual</h2>
          {renderTicket("payment")}
        </section>
      </div>

      {units > 0 && (
        <button type="button" onClick={() => setTicketOpen(true)} className="btn-gold fixed inset-x-4 min-h-13 shadow-lg bottom-20 z-10 mb-[env(safe-area-inset-bottom)] justify-between lg:hidden">
          <span>Ver venta, {pieces(units)}</span>
          <span className="tabular-nums">{formatMoney(total)}</span>
        </button>
      )}
      {ticketOpen && (
        <Modal title="Venta actual" onClose={() => setTicketOpen(false)}>
          {renderTicket("payment-sheet")}
        </Modal>
      )}

      {completed && (
        <SaleCompleted
          sale={completed.sale}
          depleted={products.filter((product) => completed.depletedIds.includes(product.id))}
          onClose={() => setCompleted(null)}
        />
      )}
    </>
  );
}

function SaleCompleted({ sale, depleted, onClose }: { sale: Sale; depleted: Product[]; onClose: () => void }) {
  const { error, run } = useAction();
  const options = Object.keys(depletedLabels) as DepletedDisplay[];
  return (
    <Modal title={`Venta ${sale.number} registrada`} onClose={onClose}>
      <p className="flex items-center gap-3 text-lg">
        <span className="grid size-9 place-items-center rounded-full bg-gold text-black">
          <Check className="size-5" aria-hidden />
        </span>
        <span>
          <strong>{formatMoney(saleTotal(sale))}</strong> en {paymentLabels[sale.paymentMethod].toLowerCase()}
        </span>
      </p>
      <p className="mt-3 text-sm text-muted">Las existencias ya se descontaron.</p>
      {depleted.map((product) => (
        <fieldset key={product.id} className="mt-6 border-t border-line pt-5">
          <legend className="sr-only">{product.name} en la página</legend>
          <div className="flex items-center gap-3">
            <ProductImage src={product.images[0]} alt="" className="size-14 rounded-md" />
            <p>
              Vendiste la última pieza de <strong>{product.name}</strong>. ¿Qué hacemos en la página?
            </p>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {options.map((option) => (
              <label key={option} className="flex min-h-12 items-center justify-center rounded-xl border border-control px-3 py-2 text-center text-sm has-checked:border-solid has-checked:bg-solid has-checked:font-semibold has-checked:text-on-solid has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold-ink">
                <input
                  type="radio"
                  name={`depleted-${product.id}`}
                  className="sr-only"
                  checked={product.depletedDisplay === option}
                  onChange={() => run(() => getClient().container.catalog.setDepletedDisplay(product.id, option))}
                />
                {depletedLabels[option]}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <ErrorText>{error}</ErrorText>
      <button type="button" onClick={onClose} className="btn-solid mt-6 w-full">
        Nueva venta
      </button>
    </Modal>
  );
}
