// Regra de identidade da inscrição: a PESSOA é o CPF. Cada pessoa tem o seu e-mail e o seu WhatsApp:
// o mesmo e-mail ou telefone não pode estar em inscrições de CPFs diferentes (em qualquer semestre).
// A mesma pessoa (mesmo CPF) pode se inscrever de novo em outro semestre com os mesmos dados.
// No mesmo semestre, o e-mail e o telefone também não repetem, nem para o mesmo CPF (o CPF já é único).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { escapeIlike } from "@/modules/auth/lookupTeacherCandidate";

export type EnrollmentConflict = "cpf" | "email" | "phone" | null;

export const DUPLICATE_CPF_MESSAGE =
  "Já existe uma inscrição com este CPF neste semestre. Se precisar corrigir alguma informação, fale com a coordenação da Escola Makários.";

export const DUPLICATE_EMAIL_MESSAGE =
  "Este e-mail já foi usado em outra inscrição. Cada pessoa precisa de um e-mail só dela (marido e esposa, pais e filhos: cada um com o seu). " +
  "Se a inscrição já é sua, não precisa enviar de novo: fale com a coordenação da Escola Makários.";

export const DUPLICATE_PHONE_MESSAGE =
  "Este WhatsApp já está em outra inscrição, de outra pessoa. Cada pessoa precisa de um número só dela (marido e esposa, pais e filhos: cada um com o seu). " +
  "Se a inscrição já é sua, não precisa enviar de novo: fale com a coordenação da Escola Makários.";

export interface DuplicateCandidate {
  seasonId: string;
  /** Omita quando o e-mail não está sendo trocado (edição): inscrição antiga já repetida segue editável. */
  email?: string;
  /** Idem para o WhatsApp. */
  phone?: string;
  /** Inscrição pública: também confere CPF repetido no semestre. */
  cpfHash?: string;
  /** Edição: o CPF não troca, mas identifica a pessoa para comparar e-mail e telefone. */
  ownCpfHash?: string;
  /** Na edição, a própria inscrição não conta como repetida. */
  excludeId?: string;
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

/** Na edição pela coordenação: só é troca de e-mail se mudar além de maiúsculas e espaços. */
export function isEmailChange(nextEmail: string, currentEmail: string): boolean {
  return normalizeEmail(nextEmail) !== normalizeEmail(currentEmail);
}

/**
 * Chave do telefone: DDD + os 8 últimos dígitos, sem o código do país e sem o 9 extra, para
 * "(62) 99576-6658", "5562995766658" e "62 9576-6658" serem reconhecidos como o mesmo número.
 * Sem DDD e 8 dígitos (menos de 10 dígitos), não compara. O banco usa a mesma conta (private.phone_key).
 */
export function phoneKey(value: string | null | undefined): string | null {
  let digits = (value ?? "").replace(/\D/g, "");
  if (digits.length >= 12 && digits.startsWith("55")) digits = digits.slice(2);
  return digits.length >= 10 ? `${digits.slice(0, 2)}${digits.slice(-8)}` : null;
}

export function isPhoneChange(nextPhone: string, currentPhone: string | null): boolean {
  return phoneKey(nextPhone) !== phoneKey(currentPhone);
}

/** Só inscrição pendente ou aprovada conta; recusada e cancelada liberam o dado. */
export const LIVE_STATUSES = ["pending", "approved"] as const;

/** O dado conflita se é do mesmo semestre ou se é de outra pessoa (CPF diferente) em qualquer semestre. */
function isShared(row: { season_id: string; cpf_hash: string }, candidate: DuplicateCandidate): boolean {
  if (row.season_id === candidate.seasonId) return true;
  const identity = candidate.cpfHash ?? candidate.ownCpfHash;
  return !!identity && row.cpf_hash !== identity;
}

/** Devolve qual dado já está em outra inscrição viva (CPF tem prioridade, depois e-mail, depois WhatsApp). */
export async function findEnrollmentConflict(
  admin: SupabaseClient<Database>,
  candidate: DuplicateCandidate,
): Promise<EnrollmentConflict> {
  if (candidate.cpfHash) {
    let query = admin
      .from("enrollment_requests")
      .select("id")
      .eq("season_id", candidate.seasonId)
      .in("status", [...LIVE_STATUSES])
      .eq("cpf_hash", candidate.cpfHash)
      .limit(1);
    if (candidate.excludeId) query = query.neq("id", candidate.excludeId);
    const { data, error } = await query;
    if (error) throw error;
    if (data && data.length > 0) return "cpf";
  }

  if (candidate.email) {
    const email = normalizeEmail(candidate.email);
    let emailQuery = admin
      .from("enrollment_requests")
      .select("id, email, season_id, cpf_hash")
      .in("status", [...LIVE_STATUSES])
      .ilike("email", `%${escapeIlike(email)}%`)
      .limit(50);
    if (candidate.excludeId) emailQuery = emailQuery.neq("id", candidate.excludeId);
    const { data: rows, error: emailError } = await emailQuery;
    if (emailError) throw emailError;
    // O ilike com curinga acha parecidos; a igualdade exata (sem espaços e maiúsculas) é conferida aqui.
    if ((rows ?? []).some((row) => normalizeEmail(row.email) === email && isShared(row, candidate))) return "email";
  }

  const key = phoneKey(candidate.phone);
  if (key) {
    let phoneQuery = admin
      .from("enrollment_requests")
      .select("id, phone, season_id, cpf_hash")
      .in("status", [...LIVE_STATUSES])
      .ilike("phone", `%${key.slice(2)}`)
      .limit(50);
    if (candidate.excludeId) phoneQuery = phoneQuery.neq("id", candidate.excludeId);
    const { data: rows, error: phoneError } = await phoneQuery;
    if (phoneError) throw phoneError;
    if ((rows ?? []).some((row) => phoneKey(row.phone) === key && isShared(row, candidate))) return "phone";
  }

  return null;
}

/**
 * Trava do banco (migração 93): se uma corrida ou outra via (edição, importação) tentar gravar
 * e-mail ou telefone de outra pessoa, o banco recusa e diz qual dado foi. Devolve o conflito ou null.
 */
export function conflictFromDbError(error: { code?: string; hint?: string | null } | null | undefined): EnrollmentConflict {
  if (!error || error.code !== "23505") return null;
  if (error.hint === "email") return "email";
  if (error.hint === "phone") return "phone";
  return "cpf";
}

export const CONFLICT_MESSAGES = {
  cpf: DUPLICATE_CPF_MESSAGE,
  email: DUPLICATE_EMAIL_MESSAGE,
  phone: DUPLICATE_PHONE_MESSAGE,
} as const;
