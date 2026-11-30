import type { ReactNode } from "react";
import Image from "next/image";

/** Páginas públicas de inscrição (sem login): o mesmo cabeçalho da página de ajuda. */
export default function InscricaoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-neutral-50">
      <header className="flex justify-center bg-brand-blue px-4 py-5">
        <Image src="/brand/logo-makarios-oficial.png" alt="Escola Makarios, Igreja Emaús" width={160} height={51} priority />
      </header>
      <main className="mx-auto flex max-w-md flex-col gap-4 px-4 py-6">{children}</main>
    </div>
  );
}
