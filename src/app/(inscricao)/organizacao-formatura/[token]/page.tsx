import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { OrganizerList } from "@/modules/graduation/components/OrganizerList";
import { loadOrganizerView } from "@/modules/graduation/signupServer";
import { eventLine } from "@/modules/graduation/signupText";

// O código está no endereço: nada de indexar nem de repassá-lo a outros sites.
export const metadata: Metadata = { title: "Formandos — organização", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function OrganizacaoFormaturaPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const view = await loadOrganizerView(token);

  if (!view) {
    return (
      <Card className="py-8 text-center text-sm text-neutral-700">Este link não é válido ou foi desativado. Peça um novo à coordenação.</Card>
    );
  }

  const updatedAt = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date());

  return (
    <>
      <div className="text-center">
        <h1 className="text-lg font-semibold text-neutral-900">{view.edition.name}</h1>
        <p className="text-sm text-neutral-700">{eventLine(view.edition)}</p>
      </div>
      <OrganizerList rows={view.rows} updatedAt={updatedAt} />
    </>
  );
}
