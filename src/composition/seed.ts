import type { Category } from "@/modules/catalog/domain/category";
import type { Product } from "@/modules/catalog/domain/product";
import type { FinanceEntry } from "@/modules/finance/domain/finance-entry";
import type { PaymentMethod, Sale } from "@/modules/sales/domain/sale";
import type { StoreDocument } from "@/shared/infrastructure/document-store";
import { fromQuetzales } from "@/shared/domain/money";

// Demo data. Only the first four products come from the client's own photos.

export const seedCategories: Category[] = [
  { id: "necklaces", slug: "collares", name: "Collares" },
  { id: "bracelets", slug: "pulseras", name: "Pulseras" },
  { id: "rings", slug: "anillos", name: "Anillos" },
  { id: "earrings", slug: "aretes", name: "Aretes" },
];

export const seedProducts: Product[] = [
  {
    id: "moon-pendant",
    code: "KR-001",
    slug: "collar-luna-con-cristal-rosa",
    name: "Collar Luna con cristal rosa",
    description:
      "Dije de media luna con piedras pequeñas y un cristal rosa que cuelga al centro. Incluye cadena trenzada.",
    categoryId: "necklaces",
    finish: "gold",
    price: fromQuetzales(125),
    cost: fromQuetzales(58),
    stock: 4,
    images: ["/products/moon-pendant.jpg", "/products/moon-pendant-detail.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: true,
  },
  {
    id: "curb-bracelet",
    code: "KR-002",
    slug: "pulsera-barbada",
    name: "Pulsera barbada",
    description:
      "Eslabón barbado clásico, plano y pulido. La más ligera de las tres.",
    categoryId: "bracelets",
    finish: "silver",
    price: fromQuetzales(250),
    cost: fromQuetzales(142),
    stock: 3,
    images: ["/products/curb-bracelet.jpg", "/products/bracelet-trio.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: true,
  },
  {
    id: "figaro-bracelet",
    code: "KR-003",
    slug: "pulsera-figaro",
    name: "Pulsera fígaro",
    description:
      "Tejido fígaro: tres eslabones cortos y uno largo. Ancho medio para uso diario.",
    categoryId: "bracelets",
    finish: "silver",
    price: fromQuetzales(275),
    cost: fromQuetzales(158),
    stock: 2,
    images: ["/products/figaro-bracelet.jpg", "/products/bracelet-trio.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: true,
  },
  {
    id: "figaro-wide-bracelet",
    code: "KR-004",
    slug: "pulsera-figaro-ancha",
    name: "Pulsera fígaro ancha",
    description:
      "El mismo tejido fígaro en su versión más ancha, con más peso y presencia.",
    categoryId: "bracelets",
    finish: "silver",
    price: fromQuetzales(430),
    cost: fromQuetzales(255),
    stock: 1,
    images: ["/products/figaro-wide-bracelet.jpg", "/products/bracelet-trio.jpg"],
    webVisible: true,
    depletedDisplay: "sold",
    featured: true,
  },
  {
    id: "solitaire-ring",
    code: "KR-005",
    slug: "anillo-solitario",
    name: "Anillo solitario",
    description:
      "Una sola piedra blanca sobre un aro liso. El anillo de nuestro logo.",
    categoryId: "rings",
    finish: "gold",
    price: fromQuetzales(185),
    cost: fromQuetzales(84),
    stock: 5,
    images: ["/products/solitaire-ring.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: true,
  },
  {
    id: "heart-pendant",
    code: "KR-006",
    slug: "collar-corazon",
    name: "Collar Corazón",
    description:
      "Corazón liso con borde redondeado y cadena de eslabón ovalado.",
    categoryId: "necklaces",
    finish: "gold",
    price: fromQuetzales(145),
    cost: fromQuetzales(62),
    stock: 6,
    images: ["/products/heart-pendant.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: true,
  },
  {
    id: "pearl-drops",
    code: "KR-007",
    slug: "aretes-de-perla-colgante",
    name: "Aretes de perla colgante",
    description:
      "Perla redonda con una piedra pequeña y gancho tipo francés.",
    categoryId: "earrings",
    finish: "gold",
    price: fromQuetzales(95),
    cost: fromQuetzales(38),
    stock: 7,
    images: ["/products/pearl-drops.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: true,
  },
  {
    id: "halo-studs",
    code: "KR-008",
    slug: "aretes-halo",
    name: "Aretes Halo",
    description:
      "Broquel con piedra central rodeada de piedras pequeñas.",
    categoryId: "earrings",
    finish: "silver",
    price: fromQuetzales(110),
    cost: fromQuetzales(46),
    stock: 1,
    images: ["/products/halo-studs.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: true,
  },
  {
    id: "emerald-ring",
    code: "KR-009",
    slug: "anillo-esmeralda",
    name: "Anillo Esmeralda",
    description:
      "Piedra verde con halo de piedras blancas sobre aro liso.",
    categoryId: "rings",
    finish: "gold",
    price: fromQuetzales(210),
    cost: fromQuetzales(98),
    stock: 0,
    images: ["/products/emerald-ring.jpg"],
    webVisible: true,
    depletedDisplay: "sold",
    featured: false,
  },
  {
    id: "tennis-bracelet",
    code: "KR-010",
    slug: "pulsera-tenis",
    name: "Pulsera tenis",
    description:
      "Línea continua de piedras blancas que da la vuelta completa.",
    categoryId: "bracelets",
    finish: "silver",
    price: fromQuetzales(320),
    cost: fromQuetzales(165),
    stock: 2,
    images: ["/products/tennis-bracelet.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: false,
  },
  {
    id: "gold-hoops",
    code: "KR-011",
    slug: "argollas-lisas",
    name: "Argollas lisas",
    description:
      "Argollas de tubo redondo, pulidas y livianas.",
    categoryId: "earrings",
    finish: "gold",
    price: fromQuetzales(85),
    cost: fromQuetzales(32),
    stock: 9,
    images: ["/products/gold-hoops.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: false,
  },
  {
    id: "cross-pendant",
    code: "KR-012",
    slug: "collar-cruz",
    name: "Collar Cruz",
    description:
      "Cruz de líneas redondeadas con una piedra al centro.",
    categoryId: "necklaces",
    finish: "silver",
    price: fromQuetzales(135),
    cost: fromQuetzales(60),
    stock: 3,
    images: ["/products/cross-pendant.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: false,
  },
  {
    id: "eternity-ring",
    code: "KR-013",
    slug: "anillo-sin-fin",
    name: "Anillo sin fin",
    description:
      "Piedras alrededor de todo el aro. Combina bien con otros anillos.",
    categoryId: "rings",
    finish: "silver",
    price: fromQuetzales(165),
    cost: fromQuetzales(74),
    stock: 4,
    images: ["/products/eternity-ring.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: false,
  },
  {
    id: "curb-chain",
    code: "KR-014",
    slug: "cadena-cubana",
    name: "Cadena cubana",
    description:
      "Cadena de eslabón cerrado con brillo por ambos lados.",
    categoryId: "necklaces",
    finish: "gold",
    price: fromQuetzales(390),
    cost: fromQuetzales(225),
    stock: 0,
    images: ["/products/curb-chain.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: false,
  },
  {
    id: "beaded-bracelet",
    code: "KR-015",
    slug: "pulsera-de-esferas-y-perlas",
    name: "Pulsera de esferas y perlas",
    description:
      "Esferas lisas con cuatro perlas intercaladas.",
    categoryId: "bracelets",
    finish: "gold",
    price: fromQuetzales(90),
    cost: fromQuetzales(34),
    stock: 8,
    images: ["/products/beaded-bracelet.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: false,
  },
  {
    id: "classic-bands",
    code: "KR-016",
    slug: "par-de-aros-clasicos",
    name: "Par de aros clásicos",
    description:
      "Dos aros lisos de distinto ancho, para pareja o para usar juntos.",
    categoryId: "rings",
    finish: "gold",
    price: fromQuetzales(240),
    cost: fromQuetzales(118),
    stock: 2,
    images: ["/products/classic-bands.jpg"],
    webVisible: true,
    depletedDisplay: "out_of_stock",
    featured: false,
  },
];

const DAY = 24 * 60 * 60 * 1000;
const PAYMENT_METHODS: PaymentMethod[] = ["cash", "transfer", "cash", "card"];

/** Park-Miller generator: the demo history looks varied but is always the same. */
function createRandom(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

function createSeedSales(now: Date): Sale[] {
  const random = createRandom(2027);
  const sales: Sale[] = [];
  for (let day = 175; day >= 1; day--) {
    // Sales grow slowly towards the present.
    if (random() > 0.5 + (175 - day) / 500) continue;
    const quantityOfLines = random() > 0.75 ? 2 : 1;
    const start = Math.floor(random() * seedProducts.length);
    const soldAt = new Date(now.getTime() - day * DAY - Math.floor(random() * 6) * 3_600_000);
    sales.push({
      id: `seed-sale-${day}`,
      number: sales.length + 1,
      soldAt: soldAt.toISOString(),
      paymentMethod: PAYMENT_METHODS[Math.floor(random() * PAYMENT_METHODS.length)],
      lines: Array.from({ length: quantityOfLines }, (_, index) => {
        const product = seedProducts[(start + index * 5) % seedProducts.length];
        return {
          productId: product.id,
          productName: product.name,
          quantity: 1,
          unitPrice: product.price,
          unitCost: product.cost,
        };
      }),
    });
  }
  return sales.reverse();
}

function createSeedEntries(now: Date): FinanceEntry[] {
  const rows: [number, FinanceEntry["kind"], string, number][] = [
    [4, "expense", "Cajitas y bolsas de regalo", 180],
    [11, "expense", "Publicidad en redes", 250],
    [18, "investment", "Compra de mercadería", 1850],
    [37, "expense", "Publicidad en redes", 250],
    [48, "expense", "Envíos y mensajería", 140],
    [66, "expense", "Publicidad en redes", 200],
    [74, "investment", "Exhibidores de terciopelo", 620],
    [95, "expense", "Cajitas y bolsas de regalo", 165],
    [108, "investment", "Compra de mercadería", 2400],
    [126, "expense", "Publicidad en redes", 200],
    [155, "expense", "Envíos y mensajería", 120],
    [170, "investment", "Compra inicial de mercadería", 3200],
  ];
  return rows.map(([daysAgo, kind, description, amount]) => ({
    id: `seed-entry-${daysAgo}`,
    kind,
    description,
    amount: fromQuetzales(amount),
    occurredAt: new Date(now.getTime() - daysAgo * DAY).toISOString(),
  }));
}

export const createSeedDocument = (now: Date): StoreDocument => ({
  products: seedProducts,
  categories: seedCategories,
  sales: createSeedSales(now),
  financeEntries: createSeedEntries(now),
});
