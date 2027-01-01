import { withdrawStock, type Product } from "@/modules/catalog/domain/product";
import type { ProductRepository } from "@/modules/catalog/domain/repositories";
import { DomainError } from "@/shared/domain/domain-error";
import type { Inventory, InventoryWithdrawal, SaleItem } from "../domain/ports";

export class CatalogInventory implements Inventory {
  constructor(private readonly products: ProductRepository) {}

  async withdraw(items: SaleItem[]): Promise<InventoryWithdrawal> {
    const byId = new Map((await this.products.findAll()).map((p) => [p.id, p]));
    const updated = new Map<string, Product>();
    const lines = items.map(({ productId, quantity }) => {
      const product = updated.get(productId) ?? byId.get(productId);
      if (!product) throw new DomainError("PRODUCT_NOT_FOUND");
      updated.set(productId, withdrawStock(product, quantity));
      return {
        productId,
        productName: product.name,
        quantity,
        unitPrice: product.price,
        unitCost: product.cost,
      };
    });
    // Saved once, after every line is valid: a sale is withdrawn whole or not at all.
    await this.products.saveMany([...updated.values()]);
    return {
      lines,
      depletedProductIds: [...updated.values()].filter((p) => p.stock === 0).map((p) => p.id),
    };
  }
}
