import type { Money } from "@/shared/domain/money";
import { createFinanceEntry, type FinanceEntryKind } from "../domain/finance-entry";
import { buildMonthlyResults, buildReport } from "../domain/finance-report";
import type { FinanceEntryRepository, SalesLedger } from "../domain/ports";

const DAY = 24 * 60 * 60 * 1000;

export class FinanceService {
  constructor(
    private readonly entries: FinanceEntryRepository,
    private readonly ledger: SalesLedger,
  ) {}

  listEntries = async () =>
    [...(await this.entries.findAll())].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));

  getReport = async (days: number, now = new Date()) =>
    buildReport(
      await this.ledger.listRecords(),
      await this.entries.findAll(),
      new Date(now.getTime() - days * DAY),
    );

  getMonthlyResults = async (months: number, now = new Date()) =>
    buildMonthlyResults(
      await this.ledger.listRecords(),
      await this.entries.findAll(),
      months,
      now,
    );

  registerEntry = async (input: {
    kind: FinanceEntryKind;
    description: string;
    amount: Money;
  }): Promise<void> => {
    const entry = createFinanceEntry({
      ...input,
      id: crypto.randomUUID(),
      occurredAt: new Date().toISOString(),
    });
    await this.entries.save(entry);
  };

  removeEntry = (id: string) => this.entries.remove(id);
}
