import "server-only";

import Link from "next/link";
import { CheckCircle2, Clock, MessageCircle } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createSupabaseServerClient } from "@/integrations/supabase/server";
import { formatDateTime } from "../dates";
import { standardizeName } from "../lists";
import { contactLink, NEXT_CEREMONY_NOTE, PENDENCY_TEXT, signupOutcome, signupWindow, type SignupPendency } from "../signup";
import { loadSignupEdition, loadStudentVoz, registrationPhone } from "../signupServer";
import { eventLine } from "../signupText";
import { StudentSignupForm } from "./SignupForms";

/** Bloco de inscrição na página /formatura do aluno. Some quando não há inscrições abertas nem inscrição feita. */
export async function StudentSignupSection({ userId, fullName }: { userId: string; fullName: string }) {
  const edition = await loadSignupEdition();
  if (!edition) return null;
  const window = signupWindow(edition, new Date());

  const supabase = await createSupabaseServerClient();
  const [voz, { data: signup }, { data: profile }] = await Promise.all([
    loadStudentVoz(supabase, userId, edition.seasonId),
    supabase
      .from("graduation_signups")
      .select("status, pendencies, participation, full_name, phone, essencia_when, caminho_when, note, review_note")
      .eq("edition_id", edition.id)
      .eq("student_id", userId)
      .maybeSingle(),
    supabase.from("profiles").select("phone").eq("id", userId).maybeSingle(),
  ]);

  const phone = signup?.phone || profile?.phone || (await registrationPhone(userId));

  const outcome = signupOutcome(voz);
  const pendencies = (signup ? signup.pendencies : outcome.pendencies) as SignupPendency[];
  const status = signup?.status ?? null;
  const who = edition.contactName ?? "a coordenação";
  const help = edition.contactPhone
    ? contactLink(edition.contactPhone, `Olá! Sou ${fullName} e quero resolver uma pendência para a formatura da Makários: ${outcome.pendencies.map((p) => PENDENCY_TEXT[p]).join("; ") || "tenho uma dúvida"}.`)
    : null;

  const helpButton = help ? (
    <a href={help} target="_blank" rel="noopener noreferrer" className={`${buttonVariants({ size: "sm" })} w-fit`}>
      <MessageCircle className="size-4" aria-hidden="true" />
      Falar com {who} no WhatsApp
    </a>
  ) : null;

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="font-semibold text-neutral-900">Inscrição para a formatura</h2>
        <p className="mt-1 text-sm text-neutral-700">{eventLine(edition)}</p>
        {edition.deadline ? <p className="text-xs text-neutral-500">Inscrições até {formatDateTime(edition.deadline)}.</p> : null}
      </div>

      {status === "confirmada" ? (
        <div className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-success/30 bg-success/10 p-3 text-sm">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
          <p className="text-neutral-800">
            <strong>Sua inscrição está confirmada.</strong> Nome no certificado: {signup!.full_name}.{" "}
            {signup!.participation === "so_certificado"
              ? `Você pediu apenas o certificado e não participará da cerimônia agora. ${NEXT_CEREMONY_NOTE}`
              : "Você vai participar da cerimônia."}
          </p>
        </div>
      ) : null}

      {status === "pendente" ? (
        <div className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-amber-400/40 bg-amber-50 p-3 text-sm">
          <Clock className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="text-amber-900">
            <strong>Inscrição recebida, mas ainda pendente.</strong> Ela só vale depois que {who} resolver ou liberar o que falta.
          </p>
        </div>
      ) : null}

      {status === "recusada" ? (
        <Alert variant="danger">Sua inscrição não foi aprovada.{signup?.review_note ? ` ${signup.review_note}` : ""} Fale com {who} para entender.</Alert>
      ) : null}

      {status !== "confirmada" && (status === "recusada" || pendencies.length > 0) ? (
        <div className="flex flex-col gap-2 text-sm">
          {pendencies.length > 0 ? (
            <>
              <p className="font-medium text-neutral-900">O que falta:</p>
              <ul className="list-disc pl-5 text-neutral-700">
                {pendencies.map((p) => (
                  <li key={p}>
                    {PENDENCY_TEXT[p]}
                    {p === "frequencia" && voz.attendancePct !== null ? ` (você está com ${String(voz.attendancePct).replace(".", ",")}%)` : ""}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p className="text-neutral-700">Procure {who} no WhatsApp para resolver.</p>
          {helpButton}
          {pendencies.includes("avaliacao") && voz.finalAssessmentId ? (
            <Link href={`/avaliacoes/${voz.finalAssessmentId}`} className="text-brand-blue underline">
              Abrir a avaliação do Voz (dá para pedir a liberação fora do prazo)
            </Link>
          ) : null}
          {pendencies.includes("sem_voz") ? (
            <Link href="/inscricao-formatura/semestre-anterior" className="text-brand-blue underline">
              Fiz o Voz em semestre anterior: usar esta outra inscrição
            </Link>
          ) : null}
        </div>
      ) : null}

      {window === "aberta" && !(signup === null && pendencies.includes("sem_voz")) ? (
        signup ? (
          <details>
            <summary className="cursor-pointer text-sm font-medium text-brand-blue">Corrigir meus dados ou mudar a participação</summary>
            <div className="mt-3">
              <StudentSignupForm
                submitLabel="Salvar alterações"
                defaults={{ participation: signup.participation, fullName: signup.full_name, phone: signup.phone, essenciaWhen: signup.essencia_when ?? "", caminhoWhen: signup.caminho_when ?? "", note: signup.note ?? "" }}
              />
            </div>
          </details>
        ) : (
          <StudentSignupForm
            submitLabel={outcome.status === "confirmada" ? "Confirmar minha inscrição" : "Enviar inscrição para análise"}
            defaults={{ participation: "", fullName: standardizeName(fullName), phone, essenciaWhen: "", caminhoWhen: "", note: "" }}
          />
        )
      ) : null}

      {window === "encerrada" && !signup ? (
        <>
          <p className="text-sm text-neutral-700">O prazo de inscrição terminou. Se você ainda quer participar, fale com {who}.</p>
          {helpButton}
        </>
      ) : null}
    </Card>
  );
}
