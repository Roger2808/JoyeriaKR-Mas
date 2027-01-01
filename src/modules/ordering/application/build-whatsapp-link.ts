import { composeOrderMessage, type OrderRequest } from "../domain/order-request";

/**
 * wa.me links carry text only. The product photo reaches the chat as the
 * preview of the product URL, built from that page's Open Graph tags.
 */
export function buildWhatsAppLink(request: OrderRequest, phoneNumber: string): string {
  const digits = phoneNumber.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(composeOrderMessage(request))}`;
}
