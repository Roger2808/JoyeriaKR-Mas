import { serverContainer } from "@/composition/server";
import { CatalogBrowser } from "@/ui/storefront/catalog-browser";

const steps = [
  ["Elige tu pieza", "Mira fotos, precio y si todavía está disponible."],
  ["Toca el botón de WhatsApp", "Se abre el chat con el producto y el mensaje ya escritos."],
  ["Coordina con nosotros", "Confirmamos tu pieza y acordamos el pago y la entrega."],
];

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    serverContainer.catalog.listStorefront(),
    serverContainer.catalog.listCategories(),
  ]);
  return (
    <>
      <section className="on-black overflow-hidden bg-black text-white">
        <div className="gutter mx-auto grid max-w-7xl items-center pb-10 md:min-h-[min(44rem,calc(100svh-4rem))] md:grid-cols-[1.15fr_1fr] md:pb-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/hero-ring.webp"
            alt="Anillo solitario dorado"
            width={1000}
            height={1143}
            fetchPriority="high"
            className="arrive-ring mx-auto h-auto w-[min(78vw,20rem,42svh)] pt-4 md:order-last md:w-full md:max-w-none md:pt-0"
          />
          <div className="max-md:text-center md:py-20">
            <h1 className="arrive display text-[clamp(2.5rem,12vw,3.5rem)] [animation-delay:120ms] md:text-6xl lg:text-7xl xl:text-[5.25rem]">
              Joyas para regalar y para quedarte.
            </h1>
            <p className="arrive mt-4 max-w-md text-base leading-relaxed text-white/75 [animation-delay:200ms] max-md:mx-auto md:mt-6 md:text-lg">
              Collares, pulseras, anillos y aretes. Elige tu pieza y pídela directo por WhatsApp.
            </p>
            <div className="arrive mt-7 flex flex-wrap gap-3 [animation-delay:260ms] max-md:justify-center md:mt-9">
              <a href="#catalogo" className="btn-gold min-h-13 px-8 text-base">
                Ver catálogo
              </a>
              <a href="#como-pedir" className="btn min-h-13 border border-white/30 px-6 text-base hover:border-white">
                Cómo pedir
              </a>
            </div>
          </div>
        </div>
      </section>

      <CatalogBrowser initialProducts={products} initialCategories={categories} />

      <section id="como-pedir" className="on-black bg-black text-white">
        <div className="gutter mx-auto max-w-7xl py-16 sm:py-24">
          <h2 className="display text-4xl sm:text-5xl">Cómo pedir</h2>
          <ol className="mt-10 grid md:grid-cols-3 md:gap-10">
            {steps.map(([title, text], index) => (
              <li key={title} className="flex gap-5 border-t border-white/15 py-6 md:flex-col md:gap-6">
                <span className="display w-8 shrink-0 text-5xl text-gold" aria-hidden>
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-1 max-w-sm leading-relaxed text-white/75">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
