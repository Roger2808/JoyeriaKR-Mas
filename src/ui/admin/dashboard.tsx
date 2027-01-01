"use client";

import Link from "next/link";
import { storefrontStatus } from "@/modules/catalog/domain/product";
import { saleTotal } from "@/modules/sales/domain/sale";
import { formatMoney } from "@/shared/domain/money";
import { formatDate, pieces } from "@/ui/shared/labels";
import { ProductImage } from "@/ui/shared/product-image";
import { routes } from "@/ui/shared/site";
import { StatusBadge } from "@/ui/shared/status-badge";
import { useLiveQuery } from "@/ui/shared/use-live-query";
import { PageTitle } from "./admin-shell";
import { ResultsChart } from "./results-chart";

export function Dashboard() {
  const data = useLiveQuery(async (app) => {
    const [products, sales, report, months] = await Promise.all([
      app.catalog.listProducts(),
      app.sales.listSales(),
      app.finance.getReport(30),
      app.finance.getMonthlyResults(6),
    ]);
    return { products, sales, report, months };
  }, null);
  if (!data) return null;

  const lowStock = data.products.filter((p) => p.stock <= 1).sort((a, b) => a.stock - b.stock);
  return (
    <>
      <PageTitle title="Resumen">
        <Link href={routes.pos} className="btn-gold">
          Registrar venta
        </Link>
      </PageTitle>
      <section aria-label="Últimos 30 días" className="panel-night p-5 sm:p-7">
        <p className="text-sm text-white/75">Ganancia neta, últimos 30 días</p>
        <p className="mt-1 text-5xl font-semibold tracking-[-0.03em] text-gold tabular-nums sm:text-6xl">{formatMoney(data.report.netProfit)}</p>
        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
          {[
            ["Ingresos", formatMoney(data.report.revenue)],
            ["Ventas", data.report.saleCount],
            ["En existencia", pieces(data.products.reduce((total, p) => total + p.stock, 0))],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-white/75 sm:text-sm">{label}</dt>
              <dd className="mt-0.5 font-semibold tabular-nums sm:text-xl">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="mt-6">
        <ResultsChart results={data.months} />
      </div>
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <section className="panel">
          <h2 className="border-b border-line px-4 py-3 font-semibold sm:px-5">Por reponer</h2>
          <ul className="divide-y divide-line">
            {lowStock.map((product) => (
              <li key={product.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <ProductImage src={product.images[0]} alt="" className="size-11 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{product.name}</p>
                  <p className="text-sm text-muted">{pieces(product.stock)}</p>
                </div>
                <StatusBadge status={storefrontStatus(product)} />
              </li>
            ))}
            {lowStock.length === 0 && (
              <li className="px-5 py-6 text-sm text-muted">Todos los productos tienen existencias.</li>
            )}
          </ul>
        </section>
        <section className="panel">
          <div className="flex items-center justify-between border-b border-line px-4 sm:px-5">
            <h2 className="py-3 font-semibold">Ventas recientes</h2>
            <Link href={routes.sales} className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
              Ver todas
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {data.sales.slice(0, 5).map((sale) => (
              <li key={sale.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm sm:px-5">
                <div className="min-w-0">
                  <p className="truncate font-medium">{sale.lines.map((line) => line.productName).join(", ")}</p>
                  <p className="text-muted">{formatDate(sale.soldAt)}</p>
                </div>
                <p className="font-semibold tabular-nums">{formatMoney(saleTotal(sale))}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
