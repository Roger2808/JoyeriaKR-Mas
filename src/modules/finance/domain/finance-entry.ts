import { DomainError } from "@/shared/domain/domain-error";
import type { Money } from "@/shared/domain/money";

/**
 * Expenses reduce net profit. Investments (merchandise, furniture) are tracked
 * apart: merchandise already counts as cost when each piece is sold.
 */
export type FinanceEntryKind = "expense" | "investment";

export interface FinanceEntry {
  id: string;
  kind: FinanceEntryKind;
  description: string;
  amount: Money;
  occurredAt: string;
}

export function createFinanceEntry(input: FinanceEntry): FinanceEntry {
  const description = input.description.trim();
  if (!description) throw new DomainError("DESCRIPTION_REQUIRED");
  if (!Number.isInteger(input.amount) || input.amount <= 0) throw new DomainError("INVALID_AMOUNT");
  return { ...input, description };
}
