import type { Category } from "./category";
import type { Product } from "./product";

export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findBySlug(slug: string): Promise<Product | null>;
  saveMany(products: Product[]): Promise<void>;
  remove(id: string): Promise<void>;
}

export interface CategoryRepository {
  findAll(): Promise<Category[]>;
  save(category: Category): Promise<void>;
  remove(id: string): Promise<void>;
}
