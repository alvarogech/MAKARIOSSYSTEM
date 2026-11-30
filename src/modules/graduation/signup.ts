import { z } from "zod";
import { isValidCpf, normalizeCpf } from "@/services/cpf";

/**
 * Regras puras da inscrição para a cerimônia (sem banco, testáveis): o que
 * conta como Voz concluído, qual a situação da inscrição e a validação do que
 * a pessoa digita.
 */

export type SignupStatus = "confirmada" | "pendente" | "recusada";
export type SignupPendency = "frequencia" | "avaliacao" | "sem_voz" | "conferir_historico";

export const SIGNUP_STATUS_LABELS: Record<SignupStatus, string> = {
  confirmada: "Confirmada",
  pendente: "Pendente",
  recusada: "Não aprovada",
};

export const PENDENCY_TEXT: Record<SignupPendency, string> = {
  frequencia: "Frequência abaixo de 75% no módulo Voz",
  avaliacao: "Avaliação final do Voz não realizada ou abaixo da nota mínima",
  sem_voz: "Não encontramos matrícula sua no Voz deste semestre",
  conferir_historico: "Conclusão do Voz em semestre anterior a conferir pela coordenação",
};

/** Participar da cerimônia ou receber apenas o certificado. */
export const PARTICIPATIONS = ["cerimonia", "so_certificado"] as const;
export type Participation = (typeof PARTICIPATIONS)[number];

export const PARTICIPATION_LABELS: Record<Participation, string> = {
  cerimonia: "Vou participar da cerimônia",
  so_certificado: "Quero apenas o certificado",
};

export const NEXT_CEREMONY_NOTE = "Quem não puder ir agora pode participar da cerimônia no semestre que vem, sem problema.";

export interface VozStanding {
  hasVoz: boolean;
  attendanceOk: boolean;
  examOk: boolean;
}

/** Concluiu o Voz = matrícula, 75% de presença e nota mínima. Qualquer falta deixa a inscrição pendente. */
export function signupOutcome(standing: VozStanding): { status: "confirmada" | "pendente"; pendencies: SignupPendency[] } {
  if (!standing.hasVoz) return { status: "pendente", pendencies: ["sem_voz"] };
  const pendencies: SignupPendency[] = [];
  if (!standing.attendanceOk) pendencies.push("frequencia");
  if (!standing.examOk) pendencies.push("avaliacao");
  return { status: pendencies.length === 0 ? "confirmada" : "pendente", pendencies };
}

export type SignupWindow = "aberta" | "encerrada" | "indisponivel";

export function signupWindow(edition: { signupsOpen: boolean; deadline: string | null } | null, now: Date): SignupWindow {
  if (!edition || !edition.signupsOpen) return "indisponivel";
  if (edition.deadline && now.getTime() > new Date(edition.deadline).getTime()) return "encerrada";
  return "aberta";
}

/** Link do WhatsApp da pessoa responsável, com a mensagem já escrita. */
export function contactLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  const full = digits.startsWith("55") && digits.length >= 12 ? digits : `55${digits}`;
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}

const name = z
  .string()
  .transform((v) => v.trim().replace(/\s+/g, " "))
  .refine((v) => v.length >= 5 && v.length <= 160 && v.split(" ").length >= 2, "Digite o nome completo (nome e sobrenome).");

const phone = z
  .string()
  .transform((v) => v.replace(/\D/g, ""))
  .refine((v) => v.length >= 10 && v.length <= 13, "Digite o WhatsApp com DDD.");

const when = (label: string) =>
  z.string().trim().min(2, `Informe quando você cursou ${label} (ex.: 1º semestre de 2026).`).max(120, "Texto longo demais.");

const note = z
  .string()
  .trim()
  .max(1000, "A observação passou de 1.000 caracteres.")
  .transform((v) => (v === "" ? null : v));

const participation = z.enum(PARTICIPATIONS, { message: "Escolha se vai participar da cerimônia ou se quer apenas o certificado." });

const currentSchema = z.object({ participation, fullName: name, phone, essenciaWhen: when("o Essência"), caminhoWhen: when("o Caminho"), note });

const previousSchema = z.object({
  participation,
  fullName: name,
  cpf: z.string().refine(isValidCpf, "CPF inválido. Confira os números.").transform(normalizeCpf),
  phone,
  vozWhen: when("o Voz"),
  essenciaWhen: when("o Essência"),
  caminhoWhen: when("o Caminho"),
  note,
});

export type CurrentSignupInput = z.infer<typeof currentSchema>;
export type PreviousSignupInput = z.infer<typeof previousSchema>;

type Parsed<T> = { ok: true; data: T } | { ok: false; errors: Record<string, string> };

function parse<S extends z.ZodType>(schema: S, raw: Record<string, unknown>): Parsed<z.infer<S>> {
  const result = schema.safeParse(Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, String(v ?? "")])));
  if (result.success) return { ok: true, data: result.data as z.infer<S> };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) errors[String(issue.path[0] ?? "form")] ??= issue.message;
  return { ok: false, errors };
}

export const parseCurrentSignup = (raw: Record<string, unknown>) => parse(currentSchema, raw);
export const parsePreviousSignup = (raw: Record<string, unknown>) => parse(previousSchema, raw);

export interface OrganizerRow {
  name: string;
  confirmed: boolean;
  /** Vai à cerimônia (false: quer apenas o certificado). */
  attending: boolean;
}

/**
 * O que a organização do evento enxerga: só nome e se está confirmado. Quem não
 * foi aprovado não aparece; motivos de pendência, telefone e CPF nunca saem daqui.
 */
export function organizerRows(signups: { full_name: string; status: string; participation?: string }[]): OrganizerRow[] {
  return signups
    .filter((s) => s.status === "confirmada" || s.status === "pendente")
    .map((s) => ({ name: s.full_name, confirmed: s.status === "confirmada", attending: s.participation !== "so_certificado" }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}
