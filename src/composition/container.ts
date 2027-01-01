import { CatalogService } from "@/modules/catalog/application/catalog-service";
import {
  DocumentCategoryRepository,
  DocumentProductRepository,
} from "@/modules/catalog/infrastructure/document-catalog-repositories";
import { FinanceService } from "@/modules/finance/application/finance-service";
import { DocumentFinanceEntryRepository } from "@/modules/finance/infrastructure/document-finance-entry-repository";
import { SalesLedgerAdapter } from "@/modules/finance/infrastructure/sales-ledger-adapter";
import { SalesService } from "@/modules/sales/application/sales-service";
import { CatalogInventory } from "@/modules/sales/infrastructure/catalog-inventory";
import { DocumentSaleRepository } from "@/modules/sales/infrastructure/document-sale-repository";
import type { DocumentStore } from "@/shared/infrastructure/document-store";

export interface Container {
  catalog: CatalogService;
  sales: SalesService;
  finance: FinanceService;
}

/** The only place that knows which adapters are in use. */
export function createContainer(store: DocumentStore): Container {
  const products = new DocumentProductRepository(store);
  const sales = new DocumentSaleRepository(store);
  return {
    catalog: new CatalogService(products, new DocumentCategoryRepository(store)),
    sales: new SalesService(sales, new CatalogInventory(products)),
    finance: new FinanceService(
      new DocumentFinanceEntryRepository(store),
      new SalesLedgerAdapter(sales),
    ),
  };
}
