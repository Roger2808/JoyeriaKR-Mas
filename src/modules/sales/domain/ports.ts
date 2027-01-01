import type { Sale, SaleLine } from "./sale";

export interface SaleRepository {
  findAll(): Promise<Sale[]>;
  save(sale: Sale): Promise<void>;
}

export interface SaleItem {
  productId: string;
  quantity: number;
}

export interface InventoryWithdrawal {
  lines: SaleLine[];
  /** Products that reached zero units with this sale. */
  depletedProductIds: string[];
}

/** What the sales context needs from the catalog. */
export interface Inventory {
  withdraw(items: SaleItem[]): Promise<InventoryWithdrawal>;
}
