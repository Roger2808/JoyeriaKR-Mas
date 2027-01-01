import Link from "next/link";
import { routes } from "@/ui/shared/site";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-4 px-4 text-center">
      <h1 className="font-display text-3xl sm:text-4xl">No encontramos esta página</h1>
      <p className="text-muted">Puede que el enlace haya cambiado.</p>
      <Link href={routes.home} className="btn-gold mt-2">
        Ir al inicio
      </Link>
    </main>
  );
}
