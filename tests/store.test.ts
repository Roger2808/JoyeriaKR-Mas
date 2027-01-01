import { beforeEach, describe, expect, it } from "vitest";
import { createContainer, type Container } from "@/composition/container";
import { createSeedDocument } from "@/composition/seed";
import { storefrontStatus } from "@/modules/catalog/domain/product";
import { buildWhatsAppLink } from "@/modules/ordering/application/build-whatsapp-link";
import { saleTotal } from "@/modules/sales/domain/sale";
import { MemoryDocumentStore } from "@/shared/infrastructure/document-store";

const NOW = new Date("2027-01-01T12:00:00Z");
let app: Container;
const find = async (id: string) => (await app.catalog.listProducts()).find((p) => p.id === id)!;

beforeEach(() => {
  const seed = createSeedDocument(NOW);
  app = createContainer(new MemoryDocumentStore({ ...seed, sales: [], financeEntries: [] }));
});

describe("point of sale", () => {
  it("lowers stock and keeps the product available while units remain", async () => {
    const result = await app.sales.registerSale([{ productId: "moon-pendant", quantity: 2 }], "cash");
    expect(saleTotal(result.sale)).toBe(25000);
    expect(result.depletedProductIds).toEqual([]);
    expect((await find("moon-pendant")).stock).toBe(2);
  });

  it("reports the last unit and applies each storefront option", async () => {
    const id = "figaro-wide-bracelet";
    const result = await app.sales.registerSale([{ productId: id, quantity: 1 }], "card");
    expect(result.depletedProductIds).toEqual([id]);
    for (const option of ["sold", "out_of_stock", "hidden"] as const) {
      await app.catalog.setDepletedDisplay(id, option);
      expect(storefrontStatus(await find(id))).toBe(option);
    }
    expect((await app.catalog.listStorefront()).some((p) => p.id === id)).toBe(false);
  });

  it("rejects overselling without touching any stock", async () => {
    const items = [
      { productId: "moon-pendant", quantity: 1 },
      { productId: "halo-studs", quantity: 2 },
    ];
    await expect(app.sales.registerSale(items, "cash")).rejects.toThrow("INSUFFICIENT_STOCK");
    expect((await find("moon-pendant")).stock).toBe(4);
    expect(await app.sales.listSales()).toEqual([]);
  });
});

describe("finance", () => {
  it("separates cost, expenses and investments", async () => {
    await app.sales.registerSale([{ productId: "moon-pendant", quantity: 1 }], "cash");
    await app.finance.registerEntry({ kind: "expense", description: "Bolsas", amount: 2000 });
    await app.finance.registerEntry({ kind: "investment", description: "Compra", amount: 90000 });
    expect(await app.finance.getReport(30)).toMatchObject({
      revenue: 12500,
      costOfSales: 5800,
      grossProfit: 6700,
      expenses: 2000,
      netProfit: 4700,
      investments: 90000,
    });
  });

  it("groups by calendar month in Guatemala", async () => {
    const months = await app.finance.getMonthlyResults(6, new Date("2027-01-01T02:00:00Z"));
    expect(months.map((m) => m.month)).toEqual([
      "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12",
    ]);
  });
});

describe("catalog", () => {
  it("protects categories in use and rejects duplicates", async () => {
    await expect(app.catalog.removeCategory("rings")).rejects.toThrow("CATEGORY_IN_USE");
    await expect(app.catalog.saveCategory({ name: "anillos" })).rejects.toThrow("CATEGORY_DUPLICATED");
  });

  it("accepts a scanned code, keeps it unique and fills in an empty one", async () => {
    const { id: _, ...draft } = await find("moon-pendant");
    const scanned = await app.catalog.saveProduct({ ...draft, code: " 7501234567890 " });
    expect(scanned.code).toBe("7501234567890");
    await expect(app.catalog.saveProduct({ ...draft, code: "kr-002" })).rejects.toThrow("CODE_DUPLICATED");
    expect((await app.catalog.saveProduct({ ...draft, code: "" })).code).toBe("KR-017");
    expect((await app.catalog.saveProduct({ ...scanned, name: "Otro" })).code).toBe("7501234567890");
  });

  it("keeps the slug when a product is renamed", async () => {
    const product = await find("moon-pendant");
    const saved = await app.catalog.saveProduct({ ...product, name: "Otro nombre" });
    expect(saved.slug).toBe(product.slug);
  });
});

it("builds a WhatsApp link with the order text and the product URL", () => {
  const link = buildWhatsAppLink(
    { productName: "Collar Luna", productCode: "KR-001", price: 12500, productUrl: "https://x.gt/producto/a" },
    "+502 1234-5678",
  );
  const url = new URL(link);
  expect(url.pathname).toBe("/50212345678");
  expect(url.searchParams.get("text")).toContain("Precio: Q125\n\nhttps://x.gt/producto/a");
});
