import "server-only";

import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createSupabaseServerClient } from "@/integrations/supabase/server";
import { signupWindow } from "../signup";
import { loadSignupEdition } from "../signupServer";
import { eventLine } from "../signupText";

/** Chamada na página inicial para quem cursou o Voz da temporada (ou já se inscreveu). */
export async function SignupDashboardCard({ userId }: { userId: string }) {
  const edition = await loadSignupEdition().catch(() => null);
  if (!edition) return null;

  const supabase = await createSupabaseServerClient();
  const [{ data: signup }, { data: voz }] = await Promise.all([
    supabase.from("graduation_signups").select("status").eq("edition_id", edition.id).eq("student_id", userId).maybeSingle(),
    supabase
      .from("enrollments")
      .select("id, season_volume_offerings!inner(season_id, volumes!inner(slug))")
      .eq("student_id", userId)
      .in("status", ["active", "regularization", "approved"])
      .eq("season_volume_offerings.season_id", edition.seasonId)
      .eq("season_volume_offerings.volumes.slug", "voz")
      .limit(1),
  ]);
  if (!signup && ((voz ?? []).length === 0 || signupWindow(edition, new Date()) !== "aberta")) return null;

  const message = !signup
    ? "As inscrições estão abertas. Faça a sua."
    : signup.status === "confirmada"
      ? "Sua inscrição está confirmada."
      : signup.status === "pendente"
        ? "Sua inscrição está pendente. Veja o que falta."
        : "Sua inscrição não foi aprovada. Veja os detalhes.";

  return (
    <Card className="flex flex-wrap items-center justify-between gap-3 border-brand-blue/40 bg-brand-blue-light/40">
      <div className="flex items-start gap-3">
        <GraduationCap className="mt-0.5 size-5 shrink-0 text-brand-blue" aria-hidden="true" />
        <div>
          <h2 className="font-semibold text-neutral-900">Formatura Makários</h2>
          <p className="text-sm text-neutral-700">{eventLine(edition)}</p>
          <p className="text-sm text-neutral-700">{message}</p>
        </div>
      </div>
      <Link href="/formatura" className={buttonVariants({ size: "sm", variant: signup ? "secondary" : "primary" })}>
        {signup ? "Ver inscrição" : "Fazer inscrição"}
      </Link>
    </Card>
  );
}
