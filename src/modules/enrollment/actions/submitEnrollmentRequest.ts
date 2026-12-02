"use server";

import { randomBytes } from "node:crypto";
import { createSupabaseAdminClient } from "@/integrations/supabase/admin";
import { ENROLLMENT_PRIVACY_TERMS_VERSION } from "@/config/enrollment";
import { protectCpf } from "../dataProtection";
import { enrollmentRequestSchema } from "../schemas";
import {
  CONFLICT_MESSAGES,
  conflictFromDbError,
  DUPLICATE_CPF_MESSAGE,
  DUPLICATE_EMAIL_MESSAGE,
  DUPLICATE_PHONE_MESSAGE,
  findEnrollmentConflict,
} from "../duplicateCheck";

export interface EnrollmentRequestState {
  success?: boolean;
  protocol?: string;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

function checked(formData: FormData, name: string): boolean {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

/** Lê um par de radios "true"/"false" — `undefined` quando nenhum foi marcado. */
function boolField(formData: FormData, name: string): boolean | undefined {
  const value = formData.get(name);
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}

const FIELD_LABELS: Record<string, string> = {
  fullName: "Nome completo",
  cpf: "CPF",
  email: "E-mail",
  phone: "WhatsApp",
  primaryVolume: "Volume",
  primarySchedule: "Turma preferida",
  secondaryVolume: "Segundo volume",
  secondarySchedule: "Turma do segundo volume",
  prerequisiteDeclaration: "Já cursou algum volume antes?",
  isOtherChurchMember: "Faz parte de outra igreja?",
  isEmausMember: "Faz parte da Igreja Emaús?",
  hasGr: "Tem GR?",
  grNetwork: "Rede do GR",
  privacyConsent: "Autorização de uso dos dados",
};

function createProtocol(): string {
  return `MK-${new Date().getUTCFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function submitEnrollmentRequest(
  _previousState: EnrollmentRequestState,
  formData: FormData,
): Promise<EnrollmentRequestState> {
  const parsed = enrollmentRequestSchema.safeParse({
    fullName: formData.get("fullName"),
    cpf: formData.get("cpf"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    primaryVolume: formData.get("primaryVolume"),
    primarySchedule: formData.get("primarySchedule"),
    wantsSecondVolume: checked(formData, "wantsSecondVolume"),
    secondaryVolume: formData.get("secondaryVolume") ?? "",
    secondarySchedule: formData.get("secondarySchedule") ?? "",
    prerequisiteDeclaration: formData.get("prerequisiteDeclaration") ?? "",
    notes: formData.get("notes") ?? "",
    isOtherChurchMember: boolField(formData, "isOtherChurchMember"),
    otherChurchName: formData.get("otherChurchName") ?? "",
    isEmausMember: boolField(formData, "isEmausMember"),
    hasGr: boolField(formData, "hasGr"),
    grNetwork: formData.get("grNetwork") ?? "",
    privacyConsent: checked(formData, "privacyConsent"),
    website: formData.get("website") ?? "",
  });

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors as Record<string, string[] | undefined>;
    const labels = Object.keys(fieldErrors)
      .filter((key) => fieldErrors[key]?.length)
      .map((key) => FIELD_LABELS[key] ?? key);
    return {
      error:
        labels.length > 0
          ? `Ainda falta preencher ou corrigir: ${labels.join(", ")}. Os campos estão marcados abaixo — o que você já preencheu foi mantido.`
          : "Revise os campos e tente novamente.",
      fieldErrors,
    };
  }

  // Honeypot: responde como sucesso sem persistir, evitando ensinar bots.
  if (parsed.data.website) {
    return { success: true, protocol: createProtocol() };
  }

  try {
    const admin = createSupabaseAdminClient();
    const { data: season } = await admin
      .from("seasons")
      .select("id")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!season) {
      return { error: "As inscrições não estão abertas neste momento." };
    }

    const protectedCpf = protectCpf(parsed.data.cpf);

    const conflict = await findEnrollmentConflict(admin, {
      seasonId: season.id,
      email: parsed.data.email,
      phone: parsed.data.phone,
      cpfHash: protectedCpf.hash,
    });
    if (conflict === "cpf") {
      return { error: DUPLICATE_CPF_MESSAGE, fieldErrors: { cpf: [DUPLICATE_CPF_MESSAGE] } };
    }
    if (conflict === "email") {
      return { error: DUPLICATE_EMAIL_MESSAGE, fieldErrors: { email: [DUPLICATE_EMAIL_MESSAGE] } };
    }
    if (conflict === "phone") {
      return { error: DUPLICATE_PHONE_MESSAGE, fieldErrors: { phone: [DUPLICATE_PHONE_MESSAGE] } };
    }

    const protocol = createProtocol();
    const { error } = await admin.from("enrollment_requests").insert({
      protocol,
      season_id: season.id,
      full_name: parsed.data.fullName,
      cpf_encrypted: protectedCpf.encrypted,
      cpf_hash: protectedCpf.hash,
      cpf_last4: protectedCpf.last4,
      email: parsed.data.email,
      phone: parsed.data.phone,
      primary_volume_slug: parsed.data.primaryVolume,
      primary_schedule_slug: parsed.data.primarySchedule,
      wants_second_volume: parsed.data.wantsSecondVolume,
      secondary_volume_slug: parsed.data.wantsSecondVolume
        ? parsed.data.secondaryVolume || null
        : null,
      secondary_schedule_slug: parsed.data.wantsSecondVolume
        ? parsed.data.secondarySchedule || null
        : null,
      prerequisite_declaration: parsed.data.prerequisiteDeclaration || null,
      notes: parsed.data.notes || null,
      is_other_church_member: parsed.data.isOtherChurchMember,
      other_church_name: parsed.data.isOtherChurchMember
        ? parsed.data.otherChurchName || null
        : null,
      is_emaus_member: parsed.data.isEmausMember,
      has_gr: parsed.data.isEmausMember ? (parsed.data.hasGr ?? null) : null,
      gr_network_slug:
        parsed.data.isEmausMember && parsed.data.hasGr ? parsed.data.grNetwork || null : null,
      status: "pending",
      privacy_terms_version: ENROLLMENT_PRIVACY_TERMS_VERSION,
      consent_at: new Date().toISOString(),
    });

    if (error) {
      // A trava do banco: dois envios ao mesmo tempo ou outra via. A dica diz qual dado repetiu.
      const dbConflict = conflictFromDbError(error);
      if (dbConflict) {
        const field = dbConflict === "cpf" ? "cpf" : dbConflict;
        return { error: CONFLICT_MESSAGES[dbConflict], fieldErrors: { [field]: [CONFLICT_MESSAGES[dbConflict]] } };
      }
      return { error: "Não foi possível enviar sua solicitação. Tente novamente em alguns instantes." };
    }

    return { success: true, protocol };
  } catch {
    return { error: "Não foi possível enviar sua solicitação. Tente novamente em alguns instantes." };
  }
}
