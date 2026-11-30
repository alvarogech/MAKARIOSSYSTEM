import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PreviousSignupForm } from "@/modules/graduation/components/SignupForms";
import { signupWindow } from "@/modules/graduation/signup";
import { loadSignupEdition } from "@/modules/graduation/signupServer";
import { eventLine } from "@/modules/graduation/signupText";

export const metadata: Metadata = { title: "Inscrição — Voz em semestre anterior", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SemestreAnteriorPage() {
  const edition = await loadSignupEdition();
  const open = signupWindow(edition, new Date()) === "aberta";

  return (
    <>
      <Link href="/inscricao-formatura" className="text-sm text-brand-blue hover:underline">
        ← Voltar
      </Link>
      <Card className="flex flex-col gap-4 py-6">
        <div>
          <h1 className="text-lg font-semibold text-neutral-900">Inscrição: Voz em semestre anterior</h1>
          {edition ? <p className="mt-1 text-sm text-neutral-700">{eventLine(edition)}</p> : null}
          <p className="mt-1 text-sm text-neutral-600">Para quem concluiu o Voz antes deste semestre e vai se formar agora.</p>
        </div>
        {open ? <PreviousSignupForm /> : <p className="text-sm text-neutral-700">As inscrições não estão abertas no momento.</p>}
      </Card>
    </>
  );
}
