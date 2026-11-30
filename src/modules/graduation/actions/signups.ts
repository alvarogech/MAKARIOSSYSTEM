"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { canAccessArea, getAuthContext } from "@/authorization";
import { createSupabaseAdminClient } from "@/integrations/supabase/admin";
import { createSupabaseServerClient } from "@/integrations/supabase/server";
import { checkRateLimit, getClientIp } from "@/modules/auth/rateLimit";
import { getPublicEnv } from "@/lib/env";
import { hashCpf } from "@/modules/enrollment/dataProtection";
import { requireGraduation, UUID } from "../guard";
import { PARTICIPATIONS, parseCurrentSignup, parsePreviousSignup, signupOutcome, signupWindow } from "../signup";
import { hashShareToken, loadSignupEdition, loadStudentVoz } from "../signupServer";

export interface SignupFormState {
  success?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  /** O que a pessoa digitou, para não perder quando um campo volta com erro. */
  values?: Record<string, string>;
}

const read = (formData: FormData, keys: string[]) => Object.fromEntries(keys.map((k) => [k, String(formData.get(k) ?? "")]));
const CLOSED = "As inscrições para a formatura não estão abertas. Fale com a coordenação.";

function refresh() {
  revalidatePath("/formatura");
  revalidatePath("/dashboard");
  revalidatePath("/coordenacao/formatura", "layout");
}

/**
 * Inscrição de quem tem conta. A situação (confirmada ou pendente) é calculada
 * aqui, no servidor, a partir da frequência e da prova; nada do que o navegador
 * manda influencia essa decisão.
 */
export async function submitStudentSignup(_prev: SignupFormState, formData: FormData): Promise<SignupFormState> {
  const values = read(formData, ["participation", "fullName", "phone", "essenciaWhen", "caminhoWhen", "note"]);
  const auth = await getAuthContext();
  if (!auth) return { error: "Sessão expirada. Entre de novo.", values };
  if (!canAccessArea(auth, "student")) return { error: "Esta área é exclusiva do perfil Aluno.", values };

  const parsed = parseCurrentSignup(values);
  if (!parsed.ok) return { fieldErrors: parsed.errors, values };

  const admin = createSupabaseAdminClient();
  const edition = await loadSignupEdition();
  if (!edition || signupWindow(edition, new Date()) !== "aberta") return { error: CLOSED, values };

  const supabase = await createSupabaseServerClient();
  const voz = await loadStudentVoz(supabase, auth.userId, edition.seasonId);
  const outcome = signupOutcome(voz);

  const [{ data: registration }, { data: existing }] = await Promise.all([
    admin
      .from("enrollment_requests")
      .select("id, cpf_hash, cpf_last4")
      .eq("student_id", auth.userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    admin.from("graduation_signups").select("id, status, pendencies, reviewed_at").eq("edition_id", edition.id).eq("student_id", auth.userId).maybeSingle(),
  ]);

  // Decisão já tomada pela coordenação não é desfeita por um novo envio do aluno.
  const decided = !!existing?.reviewed_at;
  const row = {
    participation: parsed.data.participation,
    full_name: parsed.data.fullName,
    phone: parsed.data.phone,
    essencia_when: parsed.data.essenciaWhen,
    caminho_when: parsed.data.caminhoWhen,
    note: parsed.data.note,
    status: decided ? existing!.status : outcome.status,
    pendencies: decided ? existing!.pendencies : outcome.pendencies,
  };

  const { error } = existing
    ? await admin.from("graduation_signups").update(row).eq("id", existing.id)
    : await admin.from("graduation_signups").insert({
        ...row,
        edition_id: edition.id,
        student_id: auth.userId,
        origin: "aluno_atual",
        enrollment_request_id: registration?.id ?? null,
        cpf_hash: registration?.cpf_hash ?? null,
        cpf_last4: registration?.cpf_last4 ?? null,
      });
  if (error) return { error: "Não conseguimos registrar sua inscrição agora. Tente de novo em instantes.", values };

  refresh();
  return { success: true };
}

/**
 * Inscrição pública de quem cursou o Voz em semestre anterior. Entra sempre como
 * pendente de aprovação. A resposta é a mesma achando ou não o CPF, para a
 * página não servir de consulta sobre outras pessoas.
 */
export async function submitPreviousSignup(_prev: SignupFormState, formData: FormData): Promise<SignupFormState> {
  const values = read(formData, ["participation", "fullName", "cpf", "phone", "vozWhen", "essenciaWhen", "caminhoWhen", "note"]);
  // Campo-isca: invisível para pessoas, preenchido só por robôs.
  if (String(formData.get("website") ?? "") !== "") return { success: true };

  const parsed = parsePreviousSignup(values);
  if (!parsed.ok) return { fieldErrors: parsed.errors, values };

  const admin = createSupabaseAdminClient();
  const ip = await getClientIp();
  // Folgado de propósito: muita gente pode se inscrever do mesmo Wi-Fi da igreja.
  if (!(await checkRateLimit(admin, `formatura:${ip}`, 30, 600))) {
    return { error: "Muitas inscrições enviadas daqui em pouco tempo. Espere alguns minutos e tente de novo.", values };
  }

  const edition = await loadSignupEdition();
  if (!edition || signupWindow(edition, new Date()) !== "aberta") return { error: CLOSED, values };

  const cpfHash = hashCpf(parsed.data.cpf);
  const [{ data: existing }, { data: registration }] = await Promise.all([
    admin.from("graduation_signups").select("id, status, reviewed_at").eq("edition_id", edition.id).eq("cpf_hash", cpfHash).eq("origin", "semestre_anterior").maybeSingle(),
    admin.from("enrollment_requests").select("id").eq("cpf_hash", cpfHash).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);

  const row = {
    participation: parsed.data.participation,
    full_name: parsed.data.fullName,
    phone: parsed.data.phone,
    voz_when: parsed.data.vozWhen,
    essencia_when: parsed.data.essenciaWhen,
    caminho_when: parsed.data.caminhoWhen,
    note: parsed.data.note,
  };

  let failed = false;
  if (!existing) {
    const { error } = await admin.from("graduation_signups").insert({
      ...row,
      edition_id: edition.id,
      origin: "semestre_anterior",
      cpf_hash: cpfHash,
      cpf_last4: parsed.data.cpf.slice(-4),
      enrollment_request_id: registration?.id ?? null,
      status: "pendente",
      pendencies: ["conferir_historico"],
    });
    failed = !!error;
  } else if (!existing.reviewed_at && existing.status === "pendente") {
    const { error } = await admin.from("graduation_signups").update(row).eq("id", existing.id);
    failed = !!error;
  }
  if (failed) return { error: "Não conseguimos registrar sua inscrição agora. Tente de novo em instantes.", values };

  revalidatePath("/coordenacao/formatura", "layout");
  return { success: true };
}

/** A coordenação ajusta a escolha (cerimônia ou só certificado), por exemplo a pedido pelo WhatsApp. */
export async function setSignupParticipation(formData: FormData): Promise<void> {
  const guard = await requireGraduation("configure");
  if ("error" in guard) return;
  const id = String(formData.get("id") ?? "");
  const participation = String(formData.get("participation") ?? "");
  if (!UUID.test(id) || !(PARTICIPATIONS as readonly string[]).includes(participation)) return;
  const supabase = await createSupabaseServerClient();
  await supabase.from("graduation_signups").update({ participation }).eq("id", id);
  refresh();
}

/** A coordenação aprova, recusa ou volta a inscrição para análise. */
export async function reviewSignup(formData: FormData): Promise<void> {
  const guard = await requireGraduation("configure");
  if ("error" in guard) return;
  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (!UUID.test(id) || !["confirmada", "recusada", "pendente"].includes(decision)) return;

  const supabase = await createSupabaseServerClient();
  const reopen = decision === "pendente";
  await supabase
    .from("graduation_signups")
    .update({
      status: decision,
      reviewed_by: reopen ? null : guard.auth.userId,
      reviewed_at: reopen ? null : new Date().toISOString(),
    })
    .eq("id", id);
  refresh();
}

export interface OrganizerLinkState {
  error?: string;
  message?: string;
  /** Só vem na hora de gerar: depois disso o banco guarda apenas o hash. */
  url?: string;
}

/** Gera um link novo para a organização do evento (desativando o anterior) ou apenas desativa. */
export async function manageOrganizerLink(_prev: OrganizerLinkState, formData: FormData): Promise<OrganizerLinkState> {
  const guard = await requireGraduation("configure");
  if ("error" in guard) return { error: guard.error };
  const editionId = String(formData.get("editionId") ?? "");
  const intent = String(formData.get("intent") ?? "");
  if (!UUID.test(editionId) || (intent !== "create" && intent !== "revoke")) return { error: "Pedido inválido." };

  const supabase = await createSupabaseServerClient();
  const { error: revokeError } = await supabase
    .from("graduation_share_links")
    .update({ revoked_at: new Date().toISOString() })
    .eq("edition_id", editionId)
    .is("revoked_at", null);
  if (revokeError) return { error: "Não foi possível atualizar o link." };

  if (intent === "revoke") {
    revalidatePath("/coordenacao/formatura/inscricoes");
    return { message: "Link desativado." };
  }

  const token = randomBytes(24).toString("base64url");
  const { error } = await supabase
    .from("graduation_share_links")
    .insert({ edition_id: editionId, token_hash: hashShareToken(token), created_by: guard.auth.userId });
  if (error) return { error: "Não foi possível gerar o link." };

  revalidatePath("/coordenacao/formatura/inscricoes");
  return {
    message: "Link gerado. Copie agora: ele não aparece de novo.",
    url: `${getPublicEnv().NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/organizacao-formatura/${token}`,
  };
}
