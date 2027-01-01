import { DomainError } from "@/shared/domain/domain-error";
import type { Inventory, SaleItem, SaleRepository } from "../domain/ports";
import { createSale, type PaymentMethod, type Sale } from "../domain/sale";

export interface RegisteredSale {
  sale: Sale;
  depletedProductIds: string[];
}

export class SalesService {
  constructor(
    private readonly sales: SaleRepository,
    private readonly inventory: Inventory,
  ) {}

  listSales = () => this.sales.findAll();

  registerSale = async (
    items: SaleItem[],
    paymentMethod: PaymentMethod,
  ): Promise<RegisteredSale> => {
    if (items.length === 0) throw new DomainError("EMPTY_SALE");
    const previous = await this.sales.findAll();
    const { lines, depletedProductIds } = await this.inventory.withdraw(items);
    const sale = createSale({
      id: crypto.randomUUID(),
      number: Math.max(0, ...previous.map((item) => item.number)) + 1,
      soldAt: new Date().toISOString(),
      paymentMethod,
      lines,
    });
    await this.sales.save(sale);
    return { sale, depletedProductIds };
  };
}
