import type { FinanceEntry } from "./finance-entry";
import type { SaleRecord } from "./finance-report";

export interface FinanceEntryRepository {
  findAll(): Promise<FinanceEntry[]>;
  save(entry: FinanceEntry): Promise<void>;
  remove(id: string): Promise<void>;
}

/** What the finance context needs from sales. */
export interface SalesLedger {
  listRecords(): Promise<SaleRecord[]>;
}
