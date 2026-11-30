import type { Metadata } from "next";
import Link from "next/link";
import { Download, MessageCircle } from "lucide-react";
import { can, getAuthContext } from "@/authorization";
import { AccessDenied } from "@/components/feedback/AccessDenied";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { createSupabaseServerClient } from "@/integrations/supabase/server";
import { getPublicEnv } from "@/lib/env";
import { formatBrazilianPhone } from "@/services/phone";
import { reviewSignup, setSignupParticipation } from "@/modules/graduation/actions/signups";
import { OrganizerLinkForm } from "@/modules/graduation/components/OrganizerLinkForm";
import { formatDateTime } from "@/modules/graduation/dates";
import { contactLink, PENDENCY_TEXT, SIGNUP_STATUS_LABELS, signupWindow } from "@/modules/graduation/signup";
import { inSignupTab, loadSignupList, SIGNUP_TABS } from "@/modules/graduation/signupList";
import { loadSignupEdition } from "@/modules/graduation/signupServer";
import { eventLine } from "@/modules/graduation/signupText";

export const metadata: Metadata = { title: "Inscrições — Formatura" };
export const dynamic = "force-dynamic";

const STATUS_STYLE = { confirmada: "bg-green-50 text-green-700", pendente: "bg-amber-50 text-amber-700", recusada: "bg-red-50 text-red-700" } as const;

function Decision({ id, decision, label, primary }: { id: string; decision: string; label: string; primary?: boolean }) {
  return (
    <form action={reviewSignup}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="decision" value={decision} />
      <button type="submit" className={buttonVariants({ variant: primary ? "primary" : "secondary", size: "sm" })}>
        {label}
      </button>
    </form>
  );
}

export default async function InscricoesFormaturaPage({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return null;
  if (!can(auth, { resource: "graduation", action: "view" })) {
    return <AccessDenied description="Você não tem permissão para ver a Central de Formatura." />;
  }

  const { ver } = await searchParams;
  const tab = SIGNUP_TABS.find((t) => t.code === ver)?.code ?? "confirmadas";
  const edition = await loadSignupEdition();
  if (!edition) {
    return (
      <Card>
        <p className="text-sm text-neutral-600">Não há formatura recebendo inscrições no momento.</p>
      </Card>
    );
  }

  const supabase = await createSupabaseServerClient();
  const list = await loadSignupList(supabase, edition);
  const rows = list.rows.filter((r) => inSignupTab(r, tab));
  const canReview = can(auth, { resource: "graduation", action: "configure" });
  const canExport = can(auth, { resource: "graduation", action: "export" });
  const link = `${getPublicEnv().NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/inscricao-formatura`;
  const window = signupWindow(edition, new Date());
  const { count: activeLinks } = await supabase
    .from("graduation_share_links")
    .select("id", { count: "exact", head: true })
    .eq("edition_id", edition.id)
    .is("revoked_at", null);

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-2 py-4">
        <p className="font-semibold text-neutral-900">{edition.name}</p>
        <p className="text-sm text-neutral-700">
          {eventLine(edition)} {window === "aberta" ? "Inscrições abertas" : "Inscrições encerradas"}
          {edition.deadline ? ` (prazo: ${formatDateTime(edition.deadline)})` : ""}.
        </p>
        <p className="text-sm font-medium text-neutral-900">Link para mandar no grupo</p>
        <div className="flex flex-wrap items-center gap-2">
          <code className="break-all rounded-[var(--radius-sm)] bg-neutral-50 px-2 py-1 text-sm text-neutral-700">{link}</code>
          <CopyButton value={link} label="link" />
        </div>
      </Card>

      {canReview ? (
        <Card className="flex flex-col gap-2 py-4">
          <p className="text-sm font-medium text-neutral-900">Lista em tempo real para a organização do evento</p>
          <OrganizerLinkForm editionId={edition.id} active={(activeLinks ?? 0) > 0} />
        </Card>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav className="flex flex-wrap gap-2" aria-label="Filtrar inscrições">
          {SIGNUP_TABS.map((t) => (
            <Link
              key={t.code}
              href={`/coordenacao/formatura/inscricoes?ver=${t.code}`}
              aria-current={tab === t.code ? "page" : undefined}
              className={`rounded-full px-3 py-1.5 text-sm ${tab === t.code ? "bg-brand-blue font-medium text-white" : "border border-neutral-200 bg-white text-neutral-700 hover:border-brand-blue"}`}
            >
              {t.label} <span className={tab === t.code ? "text-white/80" : "text-neutral-400"}>({list.rows.filter((r) => inSignupTab(r, t.code)).length})</span>
            </Link>
          ))}
        </nav>
        {canExport ? (
          <span className="flex gap-2">
            <a href={`/coordenacao/formatura/inscricoes/exportar?ver=${tab}&formato=csv`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
              <Download className="size-3.5" aria-hidden="true" />
              CSV
            </a>
            <a href={`/coordenacao/formatura/inscricoes/exportar?ver=${tab}&formato=xlsx`} className={buttonVariants({ variant: "secondary", size: "sm" })}>
              <Download className="size-3.5" aria-hidden="true" />
              Excel
            </a>
          </span>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <Card className="py-8 text-center text-sm text-neutral-500">Nenhuma inscrição nesta visão.</Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((r) => (
            <li key={r.id}>
              <Card className="flex flex-col gap-2 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-neutral-900">{r.name}</p>
                    <p className="text-xs text-neutral-500">
                      {r.origin === "aluno_atual" ? "Voz deste semestre" : "Semestre anterior"} · {formatBrazilianPhone(r.phone)}
                      {r.cpfLast4 ? ` · CPF final ${r.cpfLast4}` : ""} · {formatDateTime(r.createdAt)}
                    </p>
                  </div>
                  <span className="flex flex-wrap gap-1.5">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${r.participation === "so_certificado" ? "bg-violet-50 text-violet-700" : "bg-brand-blue-light text-brand-blue-dark"}`}>
                      {r.participation === "so_certificado" ? "Só certificado" : "Vai à cerimônia"}
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[r.status]}`}>{SIGNUP_STATUS_LABELS[r.status]}</span>
                  </span>
                </div>
                <p className="text-sm text-neutral-700">
                  Essência: {r.essenciaWhen ?? "—"} · Caminho: {r.caminhoWhen ?? "—"}
                  {r.vozWhen ? ` · Voz: ${r.vozWhen}` : ""}
                </p>
                {r.status !== "confirmada" && r.pendencies.length > 0 ? (
                  <p className="text-sm text-amber-800">{r.pendencies.map((p) => PENDENCY_TEXT[p]).join("; ")}.</p>
                ) : null}
                {r.status === "pendente" && r.vozNow === "concluido" ? <p className="text-sm text-green-700">Hoje os registros mostram o Voz concluído: pode aprovar.</p> : null}
                {r.status === "confirmada" && r.vozNow === "pendente" && !r.reviewed ? (
                  <p className="text-sm text-danger">Atenção: hoje os registros não mostram o Voz concluído.</p>
                ) : null}
                {r.note ? <p className="whitespace-pre-line rounded-[var(--radius-sm)] bg-neutral-50 px-3 py-2 text-sm text-neutral-700">{r.note}</p> : null}
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={contactLink(r.phone, `Olá, ${r.name.split(" ")[0]}! Sobre a sua inscrição para a formatura da Makários:`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: "secondary", size: "sm" })}
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    WhatsApp
                  </a>
                  {canReview && r.status !== "confirmada" ? <Decision id={r.id} decision="confirmada" label="Aprovar" primary /> : null}
                  {canReview && r.status !== "recusada" ? <Decision id={r.id} decision="recusada" label="Não aprovar" /> : null}
                  {canReview && r.reviewed ? <Decision id={r.id} decision="pendente" label="Voltar para análise" /> : null}
                  {canReview ? (
                    <form action={setSignupParticipation}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="participation" value={r.participation === "so_certificado" ? "cerimonia" : "so_certificado"} />
                      <button type="submit" className="text-xs text-neutral-500 underline hover:text-brand-blue">
                        {r.participation === "so_certificado" ? "Mudar para: vai à cerimônia" : "Mudar para: só certificado"}
                      </button>
                    </form>
                  ) : null}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <details className="rounded-[var(--radius-lg)] border border-neutral-200 bg-white p-4">
        <summary className="cursor-pointer text-sm font-medium text-neutral-800">
          Concluíram o Voz e ainda não se inscreveram ({list.notSignedUp.length})
        </summary>
        <ul className="mt-3 flex flex-col divide-y divide-neutral-100 text-sm">
          {list.notSignedUp.map((s) => (
            <li key={s.studentId} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                {s.name} <span className="text-neutral-500">{s.phone ? formatBrazilianPhone(s.phone) : "sem telefone"}</span>
              </span>
              {s.phone ? (
                <a
                  href={contactLink(s.phone, `Olá, ${s.name.split(" ")[0]}! A formatura da Makários está chegando. Faça sua inscrição por este link: ${link}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-brand-blue hover:underline"
                >
                  Convidar pelo WhatsApp
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
