import { can, getAuthContext } from "@/authorization";
import { createSupabaseServerClient } from "@/integrations/supabase/server";
import { toCsv, toXlsx } from "@/modules/graduation/exportFile";
import { inSignupTab, loadSignupList, SIGNUP_TABS, signupTable } from "@/modules/graduation/signupList";
import { loadSignupEdition } from "@/modules/graduation/signupServer";

export const dynamic = "force-dynamic";

/** Exporta as inscrições da formatura. A permissão é checada aqui, no servidor. */
export async function GET(request: Request): Promise<Response> {
  const auth = await getAuthContext();
  if (!auth) return new Response("Sessão expirada.", { status: 401 });
  if (!can(auth, { resource: "graduation", action: "export" })) return new Response("Sem permissão para exportar.", { status: 403 });

  const url = new URL(request.url);
  const tab = SIGNUP_TABS.find((t) => t.code === url.searchParams.get("ver"))?.code ?? "todas";
  const format = url.searchParams.get("formato") === "xlsx" ? "xlsx" : "csv";
  const edition = await loadSignupEdition();
  if (!edition) return new Response("Não há formatura recebendo inscrições.", { status: 404 });

  const list = await loadSignupList(await createSupabaseServerClient(), edition);
  const table = signupTable(list.rows.filter((r) => inSignupTab(r, tab)));
  const common = { "Content-Disposition": `attachment; filename="formatura-inscricoes-${tab}.${format}"`, "Cache-Control": "no-store" };

  if (format === "xlsx") {
    const buffer = await toXlsx(table, "Inscrições");
    return new Response(new Uint8Array(buffer), { headers: { ...common, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" } });
  }
  return new Response(toCsv(table), { headers: { ...common, "Content-Type": "text/csv; charset=utf-8" } });
}
