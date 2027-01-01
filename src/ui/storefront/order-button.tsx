"use client";

import { useSyncExternalStore } from "react";
import { isOrderable, storefrontStatus, type Product } from "@/modules/catalog/domain/product";
import { buildWhatsAppLink } from "@/modules/ordering/application/build-whatsapp-link";
import { statusLabels } from "@/ui/shared/labels";
import { routes, siteUrl, whatsAppNumber } from "@/ui/shared/site";
import { WhatsAppIcon } from "@/ui/shared/whatsapp-icon";

const noSubscription = () => () => {};

export function OrderButton({ product, compact = false }: { product: Product; compact?: boolean }) {
  // The live origin keeps links right on any domain the site is served from.
  const origin = useSyncExternalStore(
    noSubscription,
    () => window.location.origin,
    () => siteUrl,
  );
  const size = compact ? "w-full px-2" : "w-full min-h-13 text-base sm:w-auto sm:px-8";

  if (!isOrderable(product)) {
    return (
      <span className={`btn border border-line text-muted ${size}`}>
        {statusLabels[storefrontStatus(product)]}
      </span>
    );
  }
  const href = buildWhatsAppLink(
    {
      productName: product.name,
      productCode: product.code,
      price: product.price,
      productUrl: origin + routes.product(product.slug),
    },
    whatsAppNumber,
  );
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Pedir ${product.name} por WhatsApp`}
      className={`btn-solid ${size}`}
    >
      <WhatsAppIcon className={compact ? "size-4 max-[359px]:hidden" : "size-5"} />
      {compact ? (
        <span>
          Pedir<span className="max-sm:hidden"> por WhatsApp</span>
        </span>
      ) : (
        "Pedir por WhatsApp"
      )}
    </a>
  );
}
