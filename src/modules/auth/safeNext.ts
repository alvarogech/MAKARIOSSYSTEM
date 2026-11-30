/**
 * Destinos aceitos depois do login (`/login?next=...`). É uma lista fechada de
 * caminhos internos: nunca redirecionar para o que vier na URL, senão o link de
 * login vira porta para um site de terceiros.
 */
const ALLOWED = new Set(["/formatura"]);
/** A página de uma avaliação (só o id, sem nada depois): o link que a coordenação manda ao aluno. */
const ASSESSMENT = /^\/avaliacoes\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function safeNext(value: unknown): string | null {
  return typeof value === "string" && (ALLOWED.has(value) || ASSESSMENT.test(value)) ? value : null;
}
