import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { MIN_ATTENDANCE_RATIO } from "@/modules/attendance/progress";
import { formatBrazilianPhone } from "@/services/phone";
import { formatDateTime } from "./dates";
import { evaluateStudent } from "./eligibility";
import { loadStudentFacts, loadVozCandidateIds } from "./facts";
import type { ExportTable } from "./lists";
import { PENDENCY_TEXT, SIGNUP_STATUS_LABELS, type Participation, type SignupPendency, type SignupStatus } from "./signup";

type DB = SupabaseClient<Database>;

export interface SignupRow {
  id: string;
  studentId: string | null;
  origin: "aluno_atual" | "semestre_anterior";
  name: string;
  phone: string;
  cpfLast4: string | null;
  essenciaWhen: string | null;
  caminhoWhen: string | null;
  vozWhen: string | null;
  note: string | null;
  status: SignupStatus;
  pendencies: SignupPendency[];
  participation: Participation;
  reviewed: boolean;
  createdAt: string;
  /** Situação do Voz HOJE nos registros (só para quem tem conta). */
  vozNow: "concluido" | "pendente" | null;
}

export interface MissingStudent {
  studentId: string;
  name: string;
  phone: string | null;
}

export interface SignupList {
  rows: SignupRow[];
  /** Concluíram o Voz pelos registros e ainda não se inscreveram. */
  notSignedUp: MissingStudent[];
}

export async function loadSignupList(supabase: DB, edition: { id: string; seasonId: string }): Promise<SignupList> {
  const [{ data: signups, error }, candidateIds] = await Promise.all([
    supabase
      .from("graduation_signups")
      .select("id, student_id, origin, full_name, phone, cpf_last4, essencia_when, caminho_when, voz_when, note, status, pendencies, participation, reviewed_at, created_at")
      .eq("edition_id", edition.id)
      .order("full_name"),
    loadVozCandidateIds(supabase, edition.seasonId),
  ]);
  if (error) throw new Error(error.message);

  const ids = [...new Set([...candidateIds, ...(signups ?? []).map((s) => s.student_id).filter((x): x is string => !!x)])];
  const now = new Date();
  const facts = await loadStudentFacts(supabase, ids, now);
  const vozOf = new Map<string, "concluido" | "pendente">();
  for (const [id, f] of facts) {
    const voz = evaluateStudent(f, { now, minAttendanceRatio: MIN_ATTENDANCE_RATIO }).modules.find((m) => m.slug === "voz");
    vozOf.set(id, voz?.status === "concluido" ? "concluido" : "pendente");
  }

  const rows: SignupRow[] = (signups ?? []).map((s) => ({
    id: s.id,
    studentId: s.student_id,
    origin: s.origin as SignupRow["origin"],
    name: s.full_name,
    phone: s.phone,
    cpfLast4: s.cpf_last4,
    essenciaWhen: s.essencia_when,
    caminhoWhen: s.caminho_when,
    vozWhen: s.voz_when,
    note: s.note,
    status: s.status as SignupStatus,
    pendencies: s.pendencies as SignupPendency[],
    participation: s.participation as Participation,
    reviewed: !!s.reviewed_at,
    createdAt: s.created_at,
    vozNow: s.student_id ? (vozOf.get(s.student_id) ?? null) : null,
  }));

  const signed = new Set(rows.map((r) => r.studentId).filter(Boolean));
  const notSignedUp = candidateIds
    .filter((id) => !signed.has(id) && vozOf.get(id) === "concluido")
    .map((id) => ({ studentId: id, name: facts.get(id)?.fullName ?? "—", phone: facts.get(id)?.phone ?? null }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  return { rows, notSignedUp };
}

export const SIGNUP_TABS = [
  { code: "confirmadas", label: "Confirmadas" },
  { code: "pendentes", label: "Pendentes deste semestre" },
  { code: "anteriores", label: "Semestre anterior a aprovar" },
  { code: "so_certificado", label: "Só certificado" },
  { code: "recusadas", label: "Não aprovadas" },
  { code: "todas", label: "Todas" },
] as const;

export function inSignupTab(row: SignupRow, tab: string): boolean {
  if (tab === "confirmadas") return row.status === "confirmada";
  if (tab === "pendentes") return row.status === "pendente" && row.origin === "aluno_atual";
  if (tab === "anteriores") return row.status === "pendente" && row.origin === "semestre_anterior";
  if (tab === "so_certificado") return row.participation === "so_certificado" && row.status !== "recusada";
  if (tab === "recusadas") return row.status === "recusada";
  return true;
}

export function signupTable(rows: SignupRow[]): ExportTable {
  return {
    headers: ["Nome para o certificado", "WhatsApp", "Situação", "Participação", "Origem", "O que falta", "Voz hoje", "Essência", "Caminho", "Voz (semestre anterior)", "Observação", "CPF (final)", "Inscrito em"],
    rows: rows.map((r) => [
      r.name,
      formatBrazilianPhone(r.phone),
      SIGNUP_STATUS_LABELS[r.status],
      r.participation === "so_certificado" ? "Só o certificado" : "Cerimônia",
      r.origin === "aluno_atual" ? "Voz deste semestre" : "Semestre anterior",
      r.status === "confirmada" ? "" : r.pendencies.map((p) => PENDENCY_TEXT[p]).join("; "),
      r.vozNow === "concluido" ? "Concluído" : r.vozNow === "pendente" ? "Pendente" : "",
      r.essenciaWhen ?? "",
      r.caminhoWhen ?? "",
      r.vozWhen ?? "",
      r.note ?? "",
      r.cpfLast4 ?? "",
      formatDateTime(r.createdAt),
    ]),
  };
}
