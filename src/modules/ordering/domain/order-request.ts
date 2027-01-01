import { formatMoney, type Money } from "@/shared/domain/money";

export interface OrderRequest {
  productName: string;
  productCode: string;
  price: Money;
  productUrl: string;
}

/** Customer-facing text, so it is written in Spanish. */
export const composeOrderMessage = (request: OrderRequest): string =>
  [
    "¡Hola, KR Joyería y más! Quiero pedir esta pieza:",
    "",
    `*${request.productName}*`,
    `Código: ${request.productCode}`,
    `Precio: ${formatMoney(request.price)}`,
    "",
    request.productUrl,
  ].join("\n");
