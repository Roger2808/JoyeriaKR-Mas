import { serverContainer } from "@/composition/server";
import { CatalogBrowser } from "@/ui/storefront/catalog-browser";

const steps = [
  ["Elige tu pieza", "Mira fotos, precio y si todavía está disponible."],
  ["Toca Pedir por WhatsApp", "Se abre el chat con el producto y el mensaje ya escritos."],
  ["Coordina con nosotros", "Confirmamos tu pieza y acordamos el pago y la entrega."],
];

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    serverContainer.catalog.listStorefront(),
    serverContainer.catalog.listCategories(),
  ]);
  return (
    <>
      <section className="overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center px-4 sm:px-6 md:min-h-[38rem] md:grid-cols-[1.1fr_1fr]">
          <div className="pt-8 sm:pt-12 md:py-20">
            <h1 className="font-display text-[clamp(2.25rem,11.5vw,3rem)] leading-[1.05] sm:text-6xl lg:text-7xl">
              Joyas para regalar y para quedarte.
            </h1>
            <p className="mt-4 max-w-md text-lg sm:mt-6 leading-relaxed text-muted">
              Collares, pulseras, anillos y aretes. Elige tu pieza y pídela directo por WhatsApp.
            </p>
            <a href="#catalogo" className="btn-gold mt-6 min-h-13 px-8 text-base max-sm:w-full sm:mt-8">
              Ver catálogo
            </a>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/hero-ring.webp"
            alt="Anillo solitario dorado"
            width={1000}
            height={1143}
            fetchPriority="high"
            className="mx-auto w-full max-w-[17rem] sm:max-w-sm md:-mr-10 md:max-w-none"
          />
        </div>
      </section>

      <CatalogBrowser initialProducts={products} initialCategories={categories} />

      <section id="como-pedir" className="bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20">
          <h2 className="font-display text-3xl sm:text-4xl">Cómo pedir</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {steps.map(([title, text], index) => (
              <li key={title} className="flex gap-4">
                <span className="font-display text-4xl leading-none text-gold-ink" aria-hidden>
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
