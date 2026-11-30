import "server-only";

import { createHash } from "node:crypto";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { createSupabaseAdminClient } from "@/integrations/supabase/admin";
import { MIN_ATTENDANCE_RATIO } from "@/modules/attendance/progress";
import { loadStudentFrequency } from "@/modules/attendance/studentFrequency";
import { organizerRows, type OrganizerRow, type VozStanding } from "./signup";

type DB = SupabaseClient<Database>;

export interface SignupEdition {
  id: string;
  name: string;
  seasonId: string;
  eventDate: string | null;
  eventTime: string | null;
  locationName: string | null;
  deadline: string | null;
  signupsOpen: boolean;
  contactPhone: string | null;
  contactName: string | null;
}

/**
 * A edição que está recebendo inscrições. Lida pelo servidor (a página pública
 * não tem sessão); só devolve o que a própria divulgação já informa.
 */
export async function loadSignupEdition(): Promise<SignupEdition | null> {
  const { data } = await createSupabaseAdminClient()
    .from("graduation_editions")
    .select("id, name, season_id, event_date, event_time, location_name, rsvp_deadline, signups_open, contact_phone, contact_name")
    .eq("signups_open", true)
    .neq("status", "arquivada")
    .order("event_date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    seasonId: data.season_id,
    eventDate: data.event_date,
    eventTime: data.event_time?.slice(0, 5) ?? null,
    locationName: data.location_name,
    deadline: data.rsvp_deadline,
    signupsOpen: data.signups_open,
    contactPhone: data.contact_phone,
    contactName: data.contact_name,
  };
}

export const hashShareToken = (token: string) => createHash("sha256").update(token).digest("hex");

export interface OrganizerView {
  edition: { name: string; eventDate: string | null; eventTime: string | null; locationName: string | null };
  rows: OrganizerRow[];
}

/**
 * Lista para a organização do evento, aberta por um link secreto (sem login).
 * Código inexistente ou desativado devolve `null`, sem dizer qual dos dois.
 */
export async function loadOrganizerView(token: string): Promise<OrganizerView | null> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const admin = createSupabaseAdminClient();
  const { data: link } = await admin
    .from("graduation_share_links")
    .select("edition_id")
    .eq("token_hash", hashShareToken(token))
    .is("revoked_at", null)
    .maybeSingle();
  if (!link) return null;

  const [{ data: edition }, { data: signups, error }] = await Promise.all([
    admin.from("graduation_editions").select("name, event_date, event_time, location_name").eq("id", link.edition_id).maybeSingle(),
    admin.from("graduation_signups").select("full_name, status, participation").eq("edition_id", link.edition_id),
  ]);
  if (!edition) return null;
  // Falha de leitura não pode virar "lista vazia" na mão de quem organiza o evento.
  if (error) throw new Error(error.message);

  return {
    edition: { name: edition.name, eventDate: edition.event_date, eventTime: edition.event_time?.slice(0, 5) ?? null, locationName: edition.location_name },
    rows: organizerRows(signups ?? []),
  };
}

/** WhatsApp informado na inscrição da escola, quando o perfil não tem um. Só o do próprio aluno logado. */
export async function registrationPhone(userId: string): Promise<string> {
  const { data } = await createSupabaseAdminClient().from("enrollment_requests").select("phone").eq("student_id", userId).limit(1).maybeSingle();
  return data?.phone ?? "";
}

export interface StudentVoz extends VozStanding {
  /** Presença no Voz, em porcentagem do total do módulo (null sem matrícula). */
  attendancePct: number | null;
  grade: number | null;
  finalAssessmentId: string | null;
}

/**
 * Situação do próprio aluno no Voz da temporada da edição, calculada com a
 * sessão dele e com as mesmas contas da tela "Minha frequência" e da prova.
 */
export async function loadStudentVoz(supabase: DB, studentId: string, seasonId: string): Promise<StudentVoz> {
  const none: StudentVoz = { hasVoz: false, attendanceOk: false, examOk: false, attendancePct: null, grade: null, finalAssessmentId: null };

  const { data: volume } = await supabase.from("volumes").select("id, name").eq("slug", "voz").maybeSingle();
  if (!volume) return none;
  const { data: offerings } = await supabase.from("season_volume_offerings").select("id").eq("season_id", seasonId).eq("volume_id", volume.id);
  const offeringIds = (offerings ?? []).map((o) => o.id);
  if (offeringIds.length === 0) return none;

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id, class_id, season_volume_offering_id")
    .eq("student_id", studentId)
    .in("season_volume_offering_id", offeringIds)
    .in("status", ["active", "regularization", "approved"])
    .limit(1)
    .maybeSingle();
  if (!enrollment) return none;

  const [frequency, { data: assessments }, { data: attempts }] = await Promise.all([
    loadStudentFrequency(supabase, studentId),
    supabase.from("assessments").select("id, type, passing_grade").eq("season_volume_offering_id", enrollment.season_volume_offering_id),
    supabase.from("assessment_attempts").select("score, status").eq("enrollment_id", enrollment.id).in("status", ["submitted", "expired"]),
  ]);

  const view = frequency.find((v) => v.classId === enrollment.class_id);
  const total = view?.progress.totalMinutes ?? 0;
  const attended = view?.progress.attendedMinutes ?? 0;
  const final = (assessments ?? []).find((a) => a.type === "final");
  const scores = (attempts ?? []).map((a) => a.score).filter((s): s is number => s !== null).map(Number);
  const grade = scores.length > 0 ? Math.max(...scores) : null;

  return {
    hasVoz: true,
    attendanceOk: total > 0 && attended >= total * MIN_ATTENDANCE_RATIO,
    examOk: grade !== null && grade >= Number(final?.passing_grade ?? 6),
    attendancePct: total > 0 ? Math.round((attended / total) * 1000) / 10 : null,
    grade,
    finalAssessmentId: final?.id ?? null,
  };
}
