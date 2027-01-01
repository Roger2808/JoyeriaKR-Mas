import type { SaleRepository } from "@/modules/sales/domain/ports";
import { saleCost, saleTotal } from "@/modules/sales/domain/sale";
import type { SalesLedger } from "../domain/ports";

export class SalesLedgerAdapter implements SalesLedger {
  constructor(private readonly sales: SaleRepository) {}

  async listRecords() {
    return (await this.sales.findAll()).map((sale) => ({
      soldAt: sale.soldAt,
      revenue: saleTotal(sale),
      cost: saleCost(sale),
    }));
  }
}
