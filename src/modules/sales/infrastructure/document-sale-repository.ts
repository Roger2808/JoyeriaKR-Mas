import type { DocumentStore } from "@/shared/infrastructure/document-store";
import { upsertMany } from "@/shared/infrastructure/upsert-many";
import type { SaleRepository } from "../domain/ports";
import type { Sale } from "../domain/sale";

export class DocumentSaleRepository implements SaleRepository {
  constructor(private readonly store: DocumentStore) {}

  async findAll() {
    return this.store.read().sales;
  }

  async save(sale: Sale) {
    this.store.write({ sales: upsertMany(this.store.read().sales, [sale]) });
  }
}
