import { MemoryDocumentStore } from "@/shared/infrastructure/document-store";
import { createContainer } from "./container";
import { seedCategories, seedProducts } from "./seed";

/** Read-only catalog for server rendering and link previews. */
export const serverContainer = createContainer(
  new MemoryDocumentStore({
    products: seedProducts,
    categories: seedCategories,
    sales: [],
    financeEntries: [],
  }),
);
