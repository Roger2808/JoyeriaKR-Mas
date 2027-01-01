import type { DocumentStore } from "@/shared/infrastructure/document-store";
import { upsertMany } from "@/shared/infrastructure/upsert-many";
import type { FinanceEntry } from "../domain/finance-entry";
import type { FinanceEntryRepository } from "../domain/ports";

export class DocumentFinanceEntryRepository implements FinanceEntryRepository {
  constructor(private readonly store: DocumentStore) {}

  async findAll() {
    return this.store.read().financeEntries;
  }

  async save(entry: FinanceEntry) {
    this.store.write({ financeEntries: upsertMany(this.store.read().financeEntries, [entry]) });
  }

  async remove(id: string) {
    this.store.write({
      financeEntries: this.store.read().financeEntries.filter((entry) => entry.id !== id),
    });
  }
}
