import type { Metadata } from "next";
import { serverContainer } from "@/composition/server";
import { formatMoney } from "@/shared/domain/money";
import { routes } from "@/ui/shared/site";
import { ProductDetail } from "@/ui/storefront/product-detail";

type Props = { params: Promise<{ slug: string }> };

/** These tags are what WhatsApp reads to show the product photo in the chat. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await serverContainer.catalog.findOnStorefront(slug);
  if (!product) return { title: "Producto" };
  const description = `Código ${product.code}. Pídela por WhatsApp.`;
  const title = `${product.name}, ${formatMoney(product.price)}`;
  return {
    title: product.name,
    description,
    openGraph: {
      title,
      description,
      url: routes.product(product.slug),
      siteName: "KR Joyería y más",
      locale: "es_GT",
      type: "website",
      images: [{ url: product.images[0], alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  // Products created in the demo panel only exist in the browser, so a missing
  // product is resolved on the client instead of returning a 404 here.
  const product = await serverContainer.catalog.findOnStorefront(slug);
  const categories = await serverContainer.catalog.listCategories();
  const categoryName = categories.find((category) => category.id === product?.categoryId)?.name ?? "";
  return (
    <ProductDetail
      key={slug}
      slug={slug}
      initialProduct={product}
      initialCategoryName={categoryName}
      initialRelated={[]}
    />
  );
}
