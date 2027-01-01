"use client";

import {
  ExternalLink,
  Gem,
  LayoutDashboard,
  ReceiptText,
  ScanBarcode,
  Tags,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { getClient } from "@/composition/client";
import { routes } from "@/ui/shared/site";

// `path` is the folder behind each Spanish URL: a full page load reports that one.
const items = [
  { href: routes.admin, path: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: routes.pos, path: "/admin/pos", label: "Punto de venta", short: "Vender", icon: ScanBarcode },
  { href: routes.products, path: "/admin/products", label: "Productos", icon: Gem },
  { href: routes.categories, path: "/admin/categories", label: "Categorías", icon: Tags, desktopOnly: true },
  { href: routes.sales, path: "/admin/sales", label: "Ventas", icon: ReceiptText },
  { href: routes.finance, path: "/admin/finance", label: "Finanzas", icon: Wallet },
];

const noSubscription = () => () => {};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // The panel reads data stored in this browser, so it renders after hydration.
  const isClient = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  const resetDemo = () => {
    if (!window.confirm("¿Restablecer los datos? Se borran los cambios de este navegador.")) return;
    getClient().store.reset();
    window.location.reload();
  };

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15rem_1fr]">
      <aside className="on-black bg-black sticky top-0 z-20 pt-[env(safe-area-inset-top)] text-white lg:flex lg:h-dvh lg:flex-col">
        <div className="gutter flex h-14 items-center justify-between lg:h-auto lg:flex-col lg:items-start lg:px-6 lg:pb-8 lg:pt-7">
          <Link href={routes.admin} className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark.png" alt="KR" className="h-10 w-auto lg:h-20" />
            <span className="font-display text-gold lg:hidden">Panel</span>
          </Link>
          <Link href={routes.home} className="inline-flex min-h-11 items-center gap-2 text-sm text-white/75 hover:text-white lg:hidden">
            Ver página <ExternalLink className="size-4" aria-hidden />
          </Link>
        </div>
        <nav aria-label="Panel" className="hidden flex-1 flex-col gap-1 px-3 lg:flex">
          {items.map(({ href, path, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href || pathname === path ? "page" : undefined}
              className="flex min-h-11 items-center gap-3 press rounded-full px-4 text-sm text-white/75 hover:text-white aria-[current=page]:bg-gold aria-[current=page]:font-semibold aria-[current=page]:text-black"
            >
              <Icon className="size-4.5" aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <div className="hidden px-6 pb-6 text-sm text-white/75 lg:block">
          <Link href={routes.home} className="flex min-h-11 items-center gap-2 hover:text-white">
            <ExternalLink className="size-4" aria-hidden /> Ver página
          </Link>
          <p className="mt-3 border-t border-white/20 pt-4 text-xs leading-relaxed">
            Demostración. Los cambios se guardan solo en este navegador.
          </p>
          <button type="button" onClick={resetDemo} className="min-h-11 text-xs underline underline-offset-4 hover:text-white">
            Restablecer datos
          </button>
        </div>
      </aside>
      <main className="gutter min-w-0 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-6 lg:px-10 lg:pb-16 lg:pt-10">
        <div className="mx-auto max-w-6xl">{isClient ? children : null}</div>
        <div className="mt-10 border-t border-line pt-4 text-center text-xs leading-relaxed text-muted lg:hidden">
          <p>Demostración. Los cambios se guardan solo en este navegador.</p>
          <button type="button" onClick={resetDemo} className="min-h-11 px-3 underline underline-offset-4">
            Restablecer datos
          </button>
        </div>
      </main>
      <nav aria-label="Panel" className="on-black bg-black fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-white/10 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] text-white lg:hidden">
        {items
          .filter((item) => !item.desktopOnly)
          .map(({ href, path, label, short, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href || pathname === path ? "page" : undefined}
              className="press group flex h-16 flex-col items-center justify-center gap-0.5 text-[0.6875rem] text-white/75 min-[360px]:text-xs aria-[current=page]:font-semibold aria-[current=page]:text-gold"
            >
              <span className="grid h-7 w-12 place-items-center rounded-full group-aria-[current=page]:bg-gold group-aria-[current=page]:text-black">
                <Icon className="size-5" aria-hidden />
              </span>
              {short ?? label}
            </Link>
          ))}
      </nav>
    </div>
  );
}

/** `wide` gives the actions their own full-width row on phones. */
export function PageTitle({ title, wide = false, children }: { title: string; wide?: boolean; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">{title}</h1>
      {children && <div className={`flex gap-2 ${wide ? "max-sm:w-full max-sm:*:flex-1" : ""}`}>{children}</div>}
    </div>
  );
}
