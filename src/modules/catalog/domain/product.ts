import { DomainError } from "@/shared/domain/domain-error";
import type { Money } from "@/shared/domain/money";

export type Finish = "gold" | "silver";

/** What the website shows once the last unit is sold. */
export type DepletedDisplay = "sold" | "out_of_stock" | "hidden";

export type StorefrontStatus = "available" | "last_unit" | DepletedDisplay;

export interface Product {
  id: string;
  code: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  finish: Finish;
  price: Money;
  cost: Money;
  stock: number;
  images: string[];
  webVisible: boolean;
  depletedDisplay: DepletedDisplay;
  featured: boolean;
}

export function createProduct(input: Product): Product {
  const name = input.name.trim();
  if (!name) throw new DomainError("NAME_REQUIRED");
  if (!input.categoryId) throw new DomainError("CATEGORY_REQUIRED");
  if (!Number.isInteger(input.price) || input.price <= 0) throw new DomainError("INVALID_PRICE");
  if (!Number.isInteger(input.cost) || input.cost < 0) throw new DomainError("INVALID_COST");
  if (!Number.isInteger(input.stock) || input.stock < 0) throw new DomainError("INVALID_STOCK");
  return { ...input, name, description: input.description.trim() };
}

export function storefrontStatus(product: Product): StorefrontStatus {
  if (!product.webVisible) return "hidden";
  if (product.stock === 0) return product.depletedDisplay;
  return product.stock === 1 ? "last_unit" : "available";
}

export const isListedOnStorefront = (product: Product): boolean =>
  storefrontStatus(product) !== "hidden";

export const isOrderable = (product: Product): boolean => product.webVisible && product.stock > 0;

export function withdrawStock(product: Product, quantity: number): Product {
  if (!Number.isInteger(quantity) || quantity <= 0) throw new DomainError("INVALID_QUANTITY");
  if (quantity > product.stock) throw new DomainError("INSUFFICIENT_STOCK");
  return { ...product, stock: product.stock - quantity };
}

export const unitProfit = (product: Pick<Product, "price" | "cost">): Money =>
  product.price - product.cost;

/** Profit as a fraction of the sale price. */
export const profitMargin = (product: Pick<Product, "price" | "cost">): number =>
  product.price > 0 ? unitProfit(product) / product.price : 0;
