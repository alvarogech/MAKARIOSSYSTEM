"use client";

import { useActionState } from "react";
import { manageOrganizerLink, type OrganizerLinkState } from "../actions/signups";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";

/** Gera (ou desativa) o link da organização. O link só aparece na hora em que é gerado. */
export function OrganizerLinkForm({ editionId, active }: { editionId: string; active: boolean }) {
  const [state, action, pending] = useActionState(manageOrganizerLink, {} as OrganizerLinkState);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="editionId" value={editionId} />
      <p className="text-sm text-neutral-600">
        {active ? "Há um link ativo. Gerar outro desativa o anterior." : "Nenhum link ativo."} Quem tiver o link vê os nomes e a situação, sem telefone nem CPF.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" name="intent" value="create" size="sm" variant="secondary" isLoading={pending}>
          Gerar novo link da organização
        </Button>
        {active ? (
          <Button type="submit" name="intent" value="revoke" size="sm" variant="ghost" isLoading={pending}>
            Desativar o link
          </Button>
        ) : null}
      </div>
      {state.error ? <Alert variant="danger">{state.error}</Alert> : null}
      {state.message ? <Alert variant="success">{state.message}</Alert> : null}
      {state.url ? (
        <div className="flex flex-wrap items-center gap-2">
          <code className="break-all rounded-[var(--radius-sm)] bg-neutral-50 px-2 py-1 text-sm text-neutral-700">{state.url}</code>
          <CopyButton value={state.url} label="link" />
        </div>
      ) : null}
    </form>
  );
}
