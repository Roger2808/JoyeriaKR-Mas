import Link from "next/link";
import { routes } from "@/ui/shared/site";

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="on-black sticky top-0 z-20 bg-black text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href={routes.home} className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark.png" alt="KR" width={46} height={53} className="h-13 w-auto" />
            <span className="font-display tracking-wide text-gold">Joyería y más</span>
          </Link>
          <nav className="flex gap-1 text-sm sm:gap-4">
            <Link href="/#catalogo" className="inline-flex min-h-11 items-center px-2 hover:text-gold">
              Catálogo
            </Link>
            <Link href="/#como-pedir" className="inline-flex min-h-11 items-center px-2 hover:text-gold max-[379px]:hidden">
              Cómo pedir
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="on-black bg-black text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 py-14 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.png" alt="KR" width={120} height={139} loading="lazy" className="h-32 w-auto" />
          <p className="font-display text-xl tracking-wide text-gold">Joyería y más</p>
          <p className="text-sm text-white/70">Precios en quetzales. Pedidos por WhatsApp.</p>
        </div>
      </footer>
    </>
  );
}
