import type { DepletedDisplay, Finish, StorefrontStatus } from "@/modules/catalog/domain/product";
import type { PaymentMethod } from "@/modules/sales/domain/sale";
import { DomainError, type DomainErrorCode } from "@/shared/domain/domain-error";

// Every label the domain needs on screen, in the store's language.

export const finishLabels: Record<Finish, string> = { gold: "Dorado", silver: "Plateado" };

export const statusLabels: Record<StorefrontStatus, string> = {
  available: "Disponible",
  last_unit: "Última pieza",
  sold: "Vendido",
  out_of_stock: "Agotado",
  hidden: "Oculto en la web",
};

export const depletedLabels: Record<DepletedDisplay, string> = {
  sold: "Mostrar como vendido",
  out_of_stock: "Mostrar como agotado",
  hidden: "Ocultar de la página",
};

export const paymentLabels: Record<PaymentMethod, string> = {
  cash: "Efectivo",
  card: "Tarjeta",
  transfer: "Transferencia",
};

const errorLabels: Record<DomainErrorCode, string> = {
  NAME_REQUIRED: "Escribe un nombre.",
  INVALID_PRICE: "El precio debe ser mayor que cero.",
  INVALID_COST: "Revisa el costo: no puede ser negativo.",
  INVALID_STOCK: "La cantidad debe ser un número entero, cero o más.",
  INVALID_QUANTITY: "La cantidad debe ser de al menos una pieza.",
  INSUFFICIENT_STOCK: "No hay suficientes piezas en existencia.",
  EMPTY_SALE: "Agrega al menos un producto a la venta.",
  PRODUCT_NOT_FOUND: "Ese producto ya no existe.",
  CATEGORY_REQUIRED: "Elige una categoría.",
  CATEGORY_IN_USE: "Esta categoría tiene productos. Muévelos a otra antes de eliminarla.",
  CATEGORY_DUPLICATED: "Ya existe una categoría con ese nombre.",
  INVALID_AMOUNT: "El monto debe ser mayor que cero.",
  DESCRIPTION_REQUIRED: "Escribe una descripción.",
  STORAGE_FULL: "No queda espacio para guardar en este navegador. Usa una foto más liviana.",
};

export const errorMessage = (error: unknown): string =>
  error instanceof DomainError
    ? errorLabels[error.code]
    : "No se pudo completar la acción. Inténtalo de nuevo.";

const dateFormat = new Intl.DateTimeFormat("es-GT", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Guatemala",
});
const timeFormat = new Intl.DateTimeFormat("es-GT", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Guatemala",
});
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
export const formatTime = (iso: string) => timeFormat.format(new Date(iso));
export const pieces = (count: number) => `${count} ${count === 1 ? "pieza" : "piezas"}`;

/** Lets people search without typing accents. */
export const normalizeText = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
