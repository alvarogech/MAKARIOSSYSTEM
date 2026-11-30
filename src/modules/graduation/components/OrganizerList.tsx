"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import type { OrganizerRow } from "../signup";

const REFRESH_MS = 20_000;
const strip = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Lista que se atualiza sozinha (a cada 20 s, com a aba visível), com busca por nome. */
export function OrganizerList({ rows, updatedAt }: { rows: OrganizerRow[]; updatedAt: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);

  const confirmed = rows.filter((r) => r.confirmed);
  const waiting = rows.filter((r) => !r.confirmed);
  const match = (r: OrganizerRow) => strip(r.name).includes(strip(query.trim()));

  const section = (title: string, list: OrganizerRow[], Icon: typeof CheckCircle2, tone: string) => (
    <Card className="flex flex-col gap-2 p-4">
      <h2 className="flex items-center gap-2 font-semibold text-neutral-900">
        <Icon className={`size-5 ${tone}`} aria-hidden="true" />
        {title}
      </h2>
      {list.filter(match).length === 0 ? (
        <p className="text-sm text-neutral-500">{query ? "Nenhum nome encontrado." : "Ninguém ainda."}</p>
      ) : (
        <ol className="flex flex-col divide-y divide-neutral-100 text-sm">
          {list.filter(match).map((r, i) => (
            <li key={`${r.name}-${i}`} className="flex gap-3 py-2">
              <span className="w-7 shrink-0 text-right text-neutral-400">{i + 1}</span>
              <span className="text-neutral-900">{r.name}</span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2 text-center" aria-live="polite">
        {[
          { label: "Inscritos", value: rows.length },
          { label: "Confirmados", value: confirmed.length },
          { label: "Aguardando", value: waiting.length },
        ].map((stat) => (
          <Card key={stat.label} className="p-3">
            <p className="text-2xl font-semibold text-brand-blue-dark">{stat.value}</p>
            <p className="text-xs text-neutral-500">{stat.label}</p>
          </Card>
        ))}
      </div>
      <p className="text-center text-xs text-neutral-500 print:hidden">Atualizado às {updatedAt} · atualiza sozinho a cada 20 segundos</p>
      <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome" aria-label="Buscar por nome" className="print:hidden" />
      {section("Confirmados", confirmed, CheckCircle2, "text-success")}
      {section("Aguardando confirmação", waiting, Clock, "text-amber-600")}
    </div>
  );
}
