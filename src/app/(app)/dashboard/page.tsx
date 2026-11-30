import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, GraduationCap, MapPin, MessageCircle } from "lucide-react";
import { can, canAccessArea, getAuthContext } from "@/authorization";
import { ROLE_LABELS } from "@/lib/roleLabels";
import { ENROLLMENT_STATUS_LABELS } from "@/lib/enrollmentStatusLabels";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/Button";
import { createSupabaseServerClient } from "@/integrations/supabase/server";
import { CreateInvitationForm } from "@/modules/auth/components/CreateInvitationForm";
import { loadStudentHomeSummary, type StudentHomeSummary } from "@/modules/learning/studentHome";
import { FrequencyAlert, FrequencyMeter } from "@/modules/attendance/components/FrequencyPanel";
import { loadStudentFrequency, type VolumeFrequency } from "@/modules/attendance/studentFrequency";
import { loadDeclarationPrompts, type DeclarationPrompt } from "@/modules/attendance/declarations";
import { loadToday, type TodayData } from "@/modules/academic/today";
import { TodayPanel } from "@/modules/academic/components/TodayPanel";
import { NextClassDayCard } from "@/modules/academic/components/NextClassDayCard";
import { UrgentAnnouncements } from "@/modules/academic/components/UrgentAnnouncements";
import { splitStudentAnnouncements, type StudentAnnouncement } from "@/modules/academic/announcements";
import { DeclarationCard } from "@/modules/attendance/components/DeclarationCard";
import { loadStudentJourneys } from "@/modules/learning/journeyLoader";
import type { VolumeJourney } from "@/modules/learning/journey";
import { ModuleJourney } from "@/modules/learning/components/ModuleJourney";
import { NextStepCard } from "@/modules/learning/components/NextStepCard";
import { loadTeacherDashboard } from "@/modules/teaching/teacherDashboard";
import { TeacherHome } from "@/modules/teaching/components/TeacherHome";
import { getSaoPauloDateKey } from "@/lib/saoPauloDate";
import { AchievementsCard } from "@/modules/learning/components/AchievementsCard";
import { loadStudentRewards, type StudentRewards } from "@/modules/learning/achievementsLoader";
import { loadStudentInvitation, type StudentInvitation } from "@/modules/graduation/studentView";
import { SignupDashboardCard } from "@/modules/graduation/components/SignupDashboardCard";

export const metadata: Metadata = { title: "Início" };

export default async function DashboardPage() {
  const authContext = await getAuthContext();

  // O layout de (app) já garante authContext/activeRole não-nulos aqui —
  // este `if` é só para o TypeScript, sem lógica de acesso duplicada.
  if (!authContext || !authContext.activeRole) {
    return null;
  }

  // Professor: o Início é o painel de ação (próxima aula, pendências, semana).
  if (authContext.activeRole === "teacher") {
    const supabase = await createSupabaseServerClient();
    const data = await loadTeacherDashboard(supabase, authContext.userId);
    return <TeacherHome firstName={authContext.fullName.split(" ")[0] ?? ""} data={data} todayKey={getSaoPauloDateKey(new Date())} />;
  }

  const canInvite = can(authContext, {
    resource: "invitations",
    action: "create",
  });
  const canManageContent = can(authContext, { resource: "content", action: "manage" });
  const canAccessCoordination = canAccessArea(authContext, "coordination");
  const canAccessAdmin = canAccessArea(authContext, "admin");

  let studentSummary: StudentHomeSummary | null = null;
  let frequency: VolumeFrequency[] = [];
  let journeys: VolumeJourney[] = [];
  let rewards: StudentRewards | null = null;
  let declarationPrompts: DeclarationPrompt[] = [];
  let graduationInvitation: StudentInvitation | null = null;
  let studentAnnouncements: StudentAnnouncement[] = [];
  let urgentAnnouncements: StudentAnnouncement[] = [];
  if (authContext.activeRole === "student") {
    const supabase = await createSupabaseServerClient();
    studentSummary = await loadStudentHomeSummary(supabase, authContext.userId);
    frequency = await loadStudentFrequency(supabase, authContext.userId);
    // A jornada é uma camada de leitura: se algo falhar, a home continua funcionando sem ela.
    journeys = await loadStudentJourneys(supabase, authContext.userId, frequency).catch(() => []);
    rewards = await loadStudentRewards(supabase, authContext.userId, journeys).catch(() => null);
    declarationPrompts = await loadDeclarationPrompts(supabase, authContext.userId);
    // Só aparece para quem foi convidado e com a cerimônia já publicada (o banco garante).
    graduationInvitation = await loadStudentInvitation(supabase, authContext.userId).catch(() => null);
    // A política do banco já entrega só o que é para este aluno (geral, da turma ou do módulo dele).
    const { data: announcementRows } = await supabase
      .from("announcements")
      .select("id, title, body, published_at, is_urgent, expires_at")
      .order("published_at", { ascending: false })
      .limit(12);
    // Importantes (e ainda no ar) vão em destaque no topo; os comuns seguem na lista "Avisos da escola".
    const split = splitStudentAnnouncements(announcementRows ?? [], new Date());
    studentAnnouncements = split.regular;
    urgentAnnouncements = split.urgent;
  }

  // Home da coordenação/administração = "Hoje": só o que pede ação.
  const isStaffHome = authContext.activeRole === "admin" || authContext.activeRole === "coordinator";
  let today: TodayData | null = null;
  if (isStaffHome) {
    const supabase = await createSupabaseServerClient();
    today = await loadToday(supabase);
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <h1 className="text-xl font-semibold text-neutral-900">
          Olá, {authContext.fullName.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Você está navegando como{" "}
          <strong>{ROLE_LABELS[authContext.activeRole]}</strong>.
        </p>
      </Card>

      <UrgentAnnouncements items={urgentAnnouncements} />

      {today ? <NextClassDayCard day={today.nextClassDay} failed={today.nextClassDayFailed} todayKey={today.todayKey} /> : null}

      {authContext.activeRole === "student" && studentSummary ? (
        <>
          {(() => {
            const journeyNext = journeys.find((j) => j.next)?.next ?? null;
            // Avaliação em aberto sempre vem primeiro; depois o passo da jornada; por fim o passo geral.
            if (studentSummary.nextStep?.kind === "assessment") {
              return <NextStepCard title={studentSummary.nextStep.label} detail={studentSummary.nextStep.detail} href={studentSummary.nextStep.href} cta="Abrir avaliação" />;
            }
            if (studentSummary.nextStep?.kind === "late_request") {
              return <NextStepCard title={studentSummary.nextStep.label} detail={studentSummary.nextStep.detail} href={studentSummary.nextStep.href} cta="Pedir liberação da prova" />;
            }
            if (journeyNext) {
              return <NextStepCard title={journeyNext.title} detail={journeyNext.detail} href={journeyNext.href} cta={journeyNext.cta} />;
            }
            return studentSummary.nextStep ? (
              <NextStepCard title={studentSummary.nextStep.label} href={studentSummary.nextStep.href} />
            ) : null;
          })()}

          {journeys.map((journey) => (
            <ModuleJourney key={journey.enrollmentId} journey={journey} />
          ))}

          {rewards ? <AchievementsCard rewards={rewards} compact /> : null}

          {studentSummary.nextMeeting ? (
            <Card>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-blue">
                    Próximo encontro
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-neutral-900">
                    {studentSummary.nextMeeting.volumeName} · {studentSummary.nextMeeting.className}
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600">
                    {studentSummary.nextMeeting.dateLabel}
                    {studentSummary.nextMeeting.timeLabel ? ` · ${studentSummary.nextMeeting.timeLabel}` : ""}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
                    <MapPin className="size-4 shrink-0" aria-hidden="true" />
                    {studentSummary.nextMeeting.location ?? "Local a confirmar"}
                  </p>
                  {studentSummary.otherUpcomingCount > 0 ? (
                    <p className="mt-2 text-xs text-neutral-400">
                      +{studentSummary.otherUpcomingCount} outro(s) encontro(s) agendado(s) — veja na Agenda
                    </p>
                  ) : null}
                </div>
                <Calendar className="size-8 shrink-0 text-brand-blue" aria-hidden="true" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {studentSummary.nextMeeting.mapsUrl ? (
                  <a
                    href={studentSummary.nextMeeting.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonVariants({ variant: "secondary", size: "sm" })}
                  >
                    Abrir rota
                  </a>
                ) : null}
                <Link
                  href={studentSummary.nextMeeting.volumeHref}
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  Ver detalhes
                </Link>
              </div>
            </Card>
          ) : (
            <Card>
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                Próximo encontro
              </p>
              <p className="mt-2 text-sm text-neutral-500">
                Nenhum encontro agendado no momento — a coordenação ainda não programou a próxima data.
              </p>
            </Card>
          )}

          {studentAnnouncements.length > 0 ? (
            <Card>
              <h2 className="font-semibold text-neutral-900">Avisos da escola</h2>
              <ul className="mt-2 flex flex-col divide-y divide-neutral-100">
                {studentAnnouncements.map((a) => (
                  <li key={a.id} className="py-2 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium text-neutral-900">{a.title}</p>
                    <p className="whitespace-pre-line text-sm text-neutral-600">{a.body}</p>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      {new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short" }).format(new Date(a.published_at))}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}

          <SignupDashboardCard userId={authContext.userId} />

          {graduationInvitation ? (
            <Card className="flex flex-wrap items-center justify-between gap-3 border-brand-blue/40 bg-brand-blue-light/40">
              <div className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 size-5 shrink-0 text-brand-blue" aria-hidden="true" />
                <div>
                  <h2 className="font-semibold text-neutral-900">Formatura Makários</h2>
                  <p className="text-sm text-neutral-700">
                    {graduationInvitation.response === "sem_resposta"
                      ? "Parabéns! Você foi convidado(a) para a cerimônia. Confirme se estará conosco."
                      : graduationInvitation.response === "confirmado"
                        ? "Sua presença está confirmada."
                        : "Você avisou que não poderá comparecer."}
                  </p>
                </div>
              </div>
              <Link href="/formatura" className={buttonVariants({ size: "sm", variant: graduationInvitation.response === "sem_resposta" ? "primary" : "secondary" })}>
                {graduationInvitation.response === "sem_resposta" ? "Responder ao convite" : "Ver detalhes"}
              </Link>
            </Card>
          ) : null}

          {declarationPrompts
            .filter((prompt) => !prompt.declared)
            .map((prompt) => (
              <DeclarationCard key={prompt.meetingId} prompt={prompt} />
            ))}

          {frequency.map((volume) => (
            <Card key={volume.classId} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold text-neutral-900">Minha frequência · {volume.volumeName}</h2>
                <Link href="/minha-frequencia" className="text-sm font-medium text-brand-blue hover:underline">
                  Ver encontro por encontro →
                </Link>
              </div>
              {volume.progress.situation !== "em_dia" ? <FrequencyAlert view={volume} /> : null}
              <FrequencyMeter view={volume} />
            </Card>
          ))}

          <Card>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-neutral-900">Meus volumes</h2>
              {studentSummary.volumes.length > 0 ? (
                <Link href="/meus-volumes" className="text-sm text-brand-blue hover:underline">
                  Ver todos
                </Link>
              ) : null}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {studentSummary.volumes.slice(0, 4).map((volume) => (
                <Link key={volume.enrollmentId} href={`/meus-volumes/${volume.enrollmentId}`}>
                  <div className="h-full rounded-[var(--radius-sm)] border border-neutral-200 p-4 transition-colors hover:border-brand-blue">
                    <p className="font-medium text-neutral-900">{volume.volumeName}</p>
                    <p className="mt-0.5 text-xs text-neutral-500">{volume.seasonName}</p>
                    <p className="mt-1.5 text-xs font-medium text-brand-blue">
                      {ENROLLMENT_STATUS_LABELS[volume.status] ?? volume.status}
                    </p>
                  </div>
                </Link>
              ))}
              {studentSummary.volumes.length === 0 ? (
                <p className="text-sm text-neutral-400">Nenhuma matrícula encontrada ainda.</p>
              ) : null}
            </div>
            <p className="mt-3 text-xs text-neutral-500">
              Está no volume ou na turma errada?{" "}
              <Link href="/meu-cadastro" className="font-medium text-brand-blue hover:underline">
                Peça o ajuste à coordenação
              </Link>
            </p>
            {studentSummary.volumes.some((v) => v.whatsappGroupUrl) ? (
              <div className="mt-4 rounded-[var(--radius-sm)] border border-success/30 bg-success/5 p-3">
                <p className="text-sm font-medium text-neutral-900">Grupo de WhatsApp da sua turma</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {studentSummary.volumes
                    .filter((v) => v.whatsappGroupUrl)
                    .map((v) => (
                      <a
                        key={v.enrollmentId}
                        href={v.whatsappGroupUrl!}
                        target="_blank"
                        rel="noreferrer"
                        className={buttonVariants({ variant: "secondary", size: "sm" })}
                      >
                        <MessageCircle className="size-4" aria-hidden="true" />
                        Entrar no grupo — {v.volumeName}
                      </a>
                    ))}
                </div>
              </div>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/meus-volumes" className={buttonVariants({ variant: "primary", size: "sm" })}>
                Meus volumes
              </Link>
              <Link href="/agenda" className={buttonVariants({ variant: "secondary", size: "sm" })}>
                Agenda
              </Link>
            </div>
          </Card>
        </>
      ) : null}

      {today ? <TodayPanel data={today} /> : null}

      {canInvite ? (
        <Card>
          <h2 className="text-lg font-semibold text-neutral-900">
            Convidar usuário
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Envia um convite por e-mail (Supabase Auth) e registra o perfil
            que será atribuído no primeiro acesso.
          </p>
          <div className="mt-4">
            <CreateInvitationForm />
          </div>
        </Card>
      ) : null}
    </div>
  );
}
