import type { DocumentStore } from "@/shared/infrastructure/document-store";
import { upsertMany } from "@/shared/infrastructure/upsert-many";
import type { Category } from "../domain/category";
import type { Product } from "../domain/product";
import type { CategoryRepository, ProductRepository } from "../domain/repositories";

export class DocumentProductRepository implements ProductRepository {
  constructor(private readonly store: DocumentStore) {}

  async findAll() {
    return this.store.read().products;
  }

  async findBySlug(slug: string) {
    return this.store.read().products.find((product) => product.slug === slug) ?? null;
  }

  async saveMany(products: Product[]) {
    this.store.write({ products: upsertMany(this.store.read().products, products) });
  }

  async remove(id: string) {
    this.store.write({ products: this.store.read().products.filter((p) => p.id !== id) });
  }
}

export class DocumentCategoryRepository implements CategoryRepository {
  constructor(private readonly store: DocumentStore) {}

  async findAll() {
    return this.store.read().categories;
  }

  async save(category: Category) {
    this.store.write({ categories: upsertMany(this.store.read().categories, [category]) });
  }

  async remove(id: string) {
    this.store.write({ categories: this.store.read().categories.filter((c) => c.id !== id) });
  }
}
