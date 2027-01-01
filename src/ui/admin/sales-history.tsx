"use client";

import { useState } from "react";
import { saleCost, saleTotal, saleUnits } from "@/modules/sales/domain/sale";
import { formatMoney } from "@/shared/domain/money";
import { formatDate, formatTime, paymentLabels, pieces } from "@/ui/shared/labels";
import { useLiveQuery } from "@/ui/shared/use-live-query";
import { PageTitle } from "./admin-shell";

const PAGE = 15;

export function SalesHistory() {
  const sales = useLiveQuery((app) => app.sales.listSales(), []);
  const [limit, setLimit] = useState(PAGE);
  return (
    <>
      <PageTitle title="Ventas" />
      <div className="panel overflow-hidden">
        <table className="w-full text-sm">
          <thead className="table-head">
            <tr>
              <th className="py-3 pl-4 font-medium max-sm:hidden">N.º</th>
              <th className="px-4 py-3 font-medium sm:px-3">Venta</th>
              <th className="px-3 font-medium max-md:hidden">Pago</th>
              <th className="px-3 text-right font-medium max-md:hidden">Ganancia</th>
              <th className="px-4 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {sales.slice(0, limit).map((sale) => (
              <tr key={sale.id}>
                <td className="pl-4 tabular-nums text-muted max-sm:hidden">{sale.number}</td>
                <td className="px-4 py-3 sm:px-3">
                  <p className="font-medium">
                    {sale.lines.map((line) => (line.quantity > 1 ? `${line.quantity} × ` : "") + line.productName).join(", ")}
                  </p>
                  <p className="text-muted">
                    {formatDate(sale.soldAt)}, {formatTime(sale.soldAt)}, {pieces(saleUnits(sale))}
                  </p>
                </td>
                <td className="px-3 max-md:hidden">{paymentLabels[sale.paymentMethod]}</td>
                <td className="px-3 text-right tabular-nums max-md:hidden">{formatMoney(saleTotal(sale) - saleCost(sale))}</td>
                <td className="px-4 text-right font-semibold tabular-nums">{formatMoney(saleTotal(sale))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sales.length > limit && (
        <button type="button" className="btn-quiet mt-4" onClick={() => setLimit(limit + PAGE)}>
          Ver más ventas
        </button>
      )}
    </>
  );
}
