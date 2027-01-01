import type { Category } from "@/modules/catalog/domain/category";
import type { Product } from "@/modules/catalog/domain/product";
import type { FinanceEntry } from "@/modules/finance/domain/finance-entry";
import type { Sale } from "@/modules/sales/domain/sale";
import { DomainError } from "@/shared/domain/domain-error";

export interface StoreDocument {
  products: Product[];
  categories: Category[];
  sales: Sale[];
  financeEntries: FinanceEntry[];
}

/** Persistence used by the mock adapters. Replaced by Drizzle ORM adapters later. */
export interface DocumentStore {
  read(): StoreDocument;
  write(patch: Partial<StoreDocument>): void;
}

export class MemoryDocumentStore implements DocumentStore {
  constructor(private document: StoreDocument) {}

  read() {
    return this.document;
  }

  write(patch: Partial<StoreDocument>) {
    this.document = { ...this.document, ...patch };
  }
}

/** Keeps the demo data in the visitor's browser and syncs it between tabs. */
export class BrowserDocumentStore implements DocumentStore {
  private static readonly KEY = "joyeria-kr:v1";
  private cache: StoreDocument | null = null;
  private listeners = new Set<() => void>();

  constructor(private readonly createSeed: () => StoreDocument) {
    window.addEventListener("storage", (event) => {
      if (event.key !== null && event.key !== BrowserDocumentStore.KEY) return;
      this.cache = null;
      this.notify();
    });
  }

  read(): StoreDocument {
    if (this.cache) return this.cache;
    try {
      const raw = window.localStorage.getItem(BrowserDocumentStore.KEY);
      if (raw) return (this.cache = JSON.parse(raw) as StoreDocument);
    } catch {
      // Unreadable or blocked storage: fall back to fresh demo data.
    }
    return (this.cache = this.createSeed());
  }

  write(patch: Partial<StoreDocument>) {
    const next = { ...this.read(), ...patch };
    try {
      window.localStorage.setItem(BrowserDocumentStore.KEY, JSON.stringify(next));
    } catch {
      throw new DomainError("STORAGE_FULL");
    }
    this.cache = next;
    this.notify();
  }

  reset() {
    window.localStorage.removeItem(BrowserDocumentStore.KEY);
    this.cache = null;
    this.notify();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }
}
