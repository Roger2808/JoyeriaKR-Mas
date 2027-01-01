/** Resolved in next.config.ts so server and browser always agree. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const whatsAppNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

export const routes = {
  home: "/",
  product: (slug: string) => `/producto/${slug}`,
  admin: "/admin",
  pos: "/admin/punto-de-venta",
  products: "/admin/productos",
  categories: "/admin/categorias",
  sales: "/admin/ventas",
  finance: "/admin/finanzas",
};
