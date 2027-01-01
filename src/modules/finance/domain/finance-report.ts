import type { Money } from "@/shared/domain/money";
import type { FinanceEntry } from "./finance-entry";

/** A sale as finance sees it: only when, how much came in and what it cost. */
export interface SaleRecord {
  soldAt: string;
  revenue: Money;
  cost: Money;
}

export interface FinanceReport {
  revenue: Money;
  costOfSales: Money;
  grossProfit: Money;
  expenses: Money;
  netProfit: Money;
  investments: Money;
  saleCount: number;
}

export interface MonthlyResult {
  /** YYYY-MM in the store's time zone. */
  month: string;
  revenue: Money;
  outflow: Money;
}

const STORE_TIME_ZONE = "America/Guatemala";
const sum = (values: Money[]): Money => values.reduce((total, value) => total + value, 0);

export function buildReport(
  sales: SaleRecord[],
  entries: FinanceEntry[],
  since: Date,
): FinanceReport {
  const from = since.getTime();
  const inPeriod = (date: string) => new Date(date).getTime() >= from;
  const periodSales = sales.filter((sale) => inPeriod(sale.soldAt));
  const periodEntries = entries.filter((entry) => inPeriod(entry.occurredAt));
  const totalOf = (kind: FinanceEntry["kind"]) =>
    sum(periodEntries.filter((entry) => entry.kind === kind).map((entry) => entry.amount));

  const revenue = sum(periodSales.map((sale) => sale.revenue));
  const costOfSales = sum(periodSales.map((sale) => sale.cost));
  const expenses = totalOf("expense");
  return {
    revenue,
    costOfSales,
    grossProfit: revenue - costOfSales,
    expenses,
    netProfit: revenue - costOfSales - expenses,
    investments: totalOf("investment"),
    saleCount: periodSales.length,
  };
}

const monthOf = (date: string | Date): string =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: STORE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  })
    .format(new Date(date))
    .slice(0, 7);

export function buildMonthlyResults(
  sales: SaleRecord[],
  entries: FinanceEntry[],
  months: number,
  now: Date,
): MonthlyResult[] {
  const [year, month] = monthOf(now).split("-").map(Number);
  return Array.from({ length: months }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - (months - 1 - index), 15));
    const key = date.toISOString().slice(0, 7);
    const monthSales = sales.filter((sale) => monthOf(sale.soldAt) === key);
    const expenses = entries.filter(
      (entry) => entry.kind === "expense" && monthOf(entry.occurredAt) === key,
    );
    return {
      month: key,
      revenue: sum(monthSales.map((sale) => sale.revenue)),
      outflow: sum(monthSales.map((sale) => sale.cost)) + sum(expenses.map((e) => e.amount)),
    };
  });
}
