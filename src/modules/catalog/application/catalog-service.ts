import { DomainError } from "@/shared/domain/domain-error";
import { uniqueSlug } from "@/shared/domain/slug";
import { createCategory, type Category } from "../domain/category";
import {
  createProduct,
  isListedOnStorefront,
  type DepletedDisplay,
  type Product,
} from "../domain/product";
import type { CategoryRepository, ProductRepository } from "../domain/repositories";

/** An empty code asks for the next automatic one. */
export type ProductDraft = Omit<Product, "id" | "slug"> & { id?: string };

export class CatalogService {
  constructor(
    private readonly products: ProductRepository,
    private readonly categories: CategoryRepository,
  ) {}

  listProducts = () => this.products.findAll();

  listCategories = () => this.categories.findAll();

  listStorefront = async (): Promise<Product[]> =>
    (await this.products.findAll()).filter(isListedOnStorefront);

  findOnStorefront = async (slug: string): Promise<Product | null> => {
    const product = await this.products.findBySlug(slug);
    return product && isListedOnStorefront(product) ? product : null;
  };

  saveProduct = async (draft: ProductDraft): Promise<Product> => {
    const all = await this.products.findAll();
    const existing = draft.id ? all.find((product) => product.id === draft.id) : undefined;
    if (draft.id && !existing) throw new DomainError("PRODUCT_NOT_FOUND");
    const code = draft.code.trim() || existing?.code || nextCode(all);
    const key = code.toUpperCase();
    if (all.some((other) => other.id !== existing?.id && other.code.toUpperCase() === key)) {
      throw new DomainError("CODE_DUPLICATED");
    }
    const product = createProduct({
      ...draft,
      id: existing?.id ?? crypto.randomUUID(),
      // The slug never changes, so links already shared on WhatsApp keep working.
      slug: existing?.slug ?? uniqueSlug(draft.name, all.map((product) => product.slug)),
      code,
    });
    await this.products.saveMany([product]);
    return product;
  };

  removeProduct = (id: string) => this.products.remove(id);

  setWebVisibility = (id: string, webVisible: boolean) =>
    this.change(id, (product) => ({ ...product, webVisible }));

  setDepletedDisplay = (id: string, depletedDisplay: DepletedDisplay) =>
    this.change(id, (product) => ({ ...product, depletedDisplay }));

  saveCategory = async (input: { id?: string; name: string }): Promise<Category> => {
    const all = await this.categories.findAll();
    const others = all.filter((category) => category.id !== input.id);
    const existing = all.find((category) => category.id === input.id);
    const category = createCategory({
      id: existing?.id ?? crypto.randomUUID(),
      name: input.name,
      slug: existing?.slug ?? uniqueSlug(input.name, all.map((category) => category.slug)),
    });
    const key = category.name.toLocaleLowerCase("es");
    if (others.some((other) => other.name.toLocaleLowerCase("es") === key)) {
      throw new DomainError("CATEGORY_DUPLICATED");
    }
    await this.categories.save(category);
    return category;
  };

  removeCategory = async (id: string): Promise<void> => {
    const products = await this.products.findAll();
    if (products.some((product) => product.categoryId === id)) {
      throw new DomainError("CATEGORY_IN_USE");
    }
    await this.categories.remove(id);
  };

  private async change(id: string, update: (product: Product) => Product): Promise<void> {
    const product = (await this.products.findAll()).find((item) => item.id === id);
    if (!product) throw new DomainError("PRODUCT_NOT_FOUND");
    await this.products.saveMany([update(product)]);
  }
}

function nextCode(products: Product[]): string {
  // Scanned barcodes are ignored: only our own KR-000 codes count.
  const highest = Math.max(0, ...products.map((p) => Number(/^KR-(\d+)$/i.exec(p.code)?.[1] ?? 0)));
  return `KR-${String(highest + 1).padStart(3, "0")}`;
}
