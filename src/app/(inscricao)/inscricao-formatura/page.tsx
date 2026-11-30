import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, GraduationCap, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatDateTime } from "@/modules/graduation/dates";
import { contactLink, NEXT_CEREMONY_NOTE, signupWindow } from "@/modules/graduation/signup";
import { loadSignupEdition } from "@/modules/graduation/signupServer";
import { eventLine } from "@/modules/graduation/signupText";

export const metadata: Metadata = { title: "Inscrição para a formatura", robots: { index: false } };
export const dynamic = "force-dynamic";

function Option({ href, title, description }: { href: string; title: string; description: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-neutral-200 bg-white p-4 shadow-sm transition-colors hover:border-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-neutral-900">{title}</span>
        <span className="mt-0.5 block text-sm text-neutral-600">{description}</span>
      </span>
      <ArrowRight className="size-5 shrink-0 text-brand-blue" aria-hidden="true" />
    </Link>
  );
}

/** O link que vai no grupo dos concluintes: escolhe o caminho de cada um. */
export default async function InscricaoFormaturaPage() {
  const edition = await loadSignupEdition();
  const window = signupWindow(edition, new Date());
  const help = edition?.contactPhone ? contactLink(edition.contactPhone, "Olá! Tenho uma dúvida sobre a inscrição para a formatura da Makários.") : null;

  return (
    <>
      <Card className="flex flex-col items-center gap-2 py-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-blue-light text-brand-blue">
          <GraduationCap className="size-6" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-semibold text-neutral-900">Formatura Makários</h1>
        {edition ? <p className="text-sm text-neutral-700">{eventLine(edition)}</p> : null}
        {window === "aberta" && edition?.deadline ? <p className="text-xs text-neutral-500">Inscrições até {formatDateTime(edition.deadline)}.</p> : null}
      </Card>

      {window === "aberta" ? (
        <>
          <p className="px-1 text-sm font-medium text-neutral-800">Quando você cursou o módulo Voz?</p>
          <Option href="/login?next=/formatura" title="Neste semestre" description="Entre com a sua conta da plataforma e faça a inscrição." />
          <Option href="/inscricao-formatura/semestre-anterior" title="Em semestre anterior" description="Preencha a inscrição aqui mesmo, sem precisar de conta." />
          <p className="rounded-[var(--radius-sm)] bg-brand-blue-light px-3 py-2 text-sm text-brand-blue-dark">
            Não vai poder ou não quer ir à cerimônia? Na inscrição dá para pedir apenas o certificado. {NEXT_CEREMONY_NOTE}
          </p>
        </>
      ) : (
        <Card className="py-6 text-center text-sm text-neutral-700">
          {window === "encerrada" ? "As inscrições já terminaram." : "As inscrições para a formatura não estão abertas no momento."}
        </Card>
      )}

      {help ? (
        <a href={help} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-sm font-medium text-brand-blue hover:underline">
          <MessageCircle className="size-4" aria-hidden="true" />
          Dúvida ou pendência? Fale com {edition?.contactName ?? "a coordenação"} no WhatsApp
        </a>
      ) : null}
    </>
  );
}
