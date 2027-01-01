export type DomainErrorCode =
  | "NAME_REQUIRED"
  | "CODE_DUPLICATED"
  | "INVALID_PRICE"
  | "INVALID_COST"
  | "INVALID_STOCK"
  | "INVALID_QUANTITY"
  | "INSUFFICIENT_STOCK"
  | "EMPTY_SALE"
  | "PRODUCT_NOT_FOUND"
  | "CATEGORY_REQUIRED"
  | "CATEGORY_IN_USE"
  | "CATEGORY_DUPLICATED"
  | "INVALID_AMOUNT"
  | "DESCRIPTION_REQUIRED"
  | "STORAGE_FULL";

export class DomainError extends Error {
  constructor(readonly code: DomainErrorCode) {
    super(code);
    this.name = "DomainError";
  }
}
