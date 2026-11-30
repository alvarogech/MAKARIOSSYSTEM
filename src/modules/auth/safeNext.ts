/**
 * Destinos aceitos depois do login (`/login?next=...`). É uma lista fechada de
 * caminhos internos: nunca redirecionar para o que vier na URL, senão o link de
 * login vira porta para um site de terceiros.
 */
const ALLOWED = new Set(["/formatura"]);

export function safeNext(value: unknown): string | null {
  return typeof value === "string" && ALLOWED.has(value) ? value : null;
}
