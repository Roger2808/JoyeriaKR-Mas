import { DomainError } from "@/shared/domain/domain-error";
import type { Money } from "@/shared/domain/money";

export type PaymentMethod = "cash" | "card" | "transfer";

/** Name, price and cost are copied at sale time so later edits never alter history. */
export interface SaleLine {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: Money;
  unitCost: Money;
}

export interface Sale {
  id: string;
  number: number;
  soldAt: string;
  paymentMethod: PaymentMethod;
  lines: SaleLine[];
}

export function createSale(input: Sale): Sale {
  if (input.lines.length === 0) throw new DomainError("EMPTY_SALE");
  if (input.lines.some((line) => !Number.isInteger(line.quantity) || line.quantity <= 0)) {
    throw new DomainError("INVALID_QUANTITY");
  }
  return input;
}

export const saleTotal = (sale: Pick<Sale, "lines">): Money =>
  sale.lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);

export const saleCost = (sale: Pick<Sale, "lines">): Money =>
  sale.lines.reduce((sum, line) => sum + line.unitCost * line.quantity, 0);

export const saleUnits = (sale: Pick<Sale, "lines">): number =>
  sale.lines.reduce((sum, line) => sum + line.quantity, 0);
