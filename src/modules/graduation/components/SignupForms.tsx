"use client";

import { useActionState } from "react";
import { submitPreviousSignup, submitStudentSignup, type SignupFormState } from "../actions/signups";
import { NEXT_CEREMONY_NOTE, PARTICIPATION_LABELS, PARTICIPATIONS } from "../signup";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

const TEXTAREA =
  "w-full rounded-[var(--radius-sm)] border border-neutral-200 bg-white px-3 py-2 text-sm focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue";

function Field({
  name,
  label,
  state,
  defaultValue,
  hint,
  ...input
}: { name: string; label: string; state: SignupFormState; defaultValue?: string; hint?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "defaultValue">) {
  const error = state.fieldErrors?.[name];
  return (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} defaultValue={state.values?.[name] ?? defaultValue ?? ""} hasError={!!error} required {...input} />
      {hint ? <p className="mt-1 text-xs text-neutral-500">{hint}</p> : null}
      {error ? <p className="mt-1 text-sm text-danger">{error}</p> : null}
    </div>
  );
}

function ParticipationField({ state, defaultValue }: { state: SignupFormState; defaultValue?: string }) {
  const selected = state.values?.participation ?? defaultValue ?? "";
  const error = state.fieldErrors?.participation;
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium text-neutral-700">Como você vai participar?</legend>
      {PARTICIPATIONS.map((value) => (
        <label
          key={value}
          className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] border border-neutral-200 p-3 text-sm text-neutral-800 transition-colors hover:border-brand-blue has-[:checked]:border-brand-blue has-[:checked]:bg-brand-blue-light"
        >
          <input type="radio" name="participation" value={value} defaultChecked={selected === value} required className="mt-0.5 size-5 shrink-0 accent-brand-blue" />
          <span>
            <span className="font-medium">{PARTICIPATION_LABELS[value]}</span>
            {value === "so_certificado" ? <span className="mt-0.5 block text-neutral-600">Não vou participar da cerimônia agora. {NEXT_CEREMONY_NOTE}</span> : null}
          </span>
        </label>
      ))}
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </fieldset>
  );
}

function Note({ state, defaultValue }: { state: SignupFormState; defaultValue?: string }) {
  return (
    <div>
      <Label htmlFor="note">Observação (opcional)</Label>
      <textarea id="note" name="note" rows={2} maxLength={1000} defaultValue={state.values?.note ?? defaultValue ?? ""} className={TEXTAREA} />
      {state.fieldErrors?.note ? <p className="mt-1 text-sm text-danger">{state.fieldErrors.note}</p> : null}
    </div>
  );
}

export interface StudentSignupDefaults {
  participation: string;
  fullName: string;
  phone: string;
  essenciaWhen: string;
  caminhoWhen: string;
  note: string;
}

export function StudentSignupForm({ defaults, submitLabel }: { defaults: StudentSignupDefaults; submitLabel: string }) {
  const [state, action, pending] = useActionState(submitStudentSignup, {} as SignupFormState);
  if (state.success) {
    return <Alert variant="success">Inscrição registrada. Confira a situação logo acima.</Alert>;
  }
  return (
    // A `key` recria o formulário com o que foi digitado quando o servidor devolve um erro.
    <form action={action} key={JSON.stringify(state.values ?? {})} className="flex flex-col gap-4" noValidate>
      <ParticipationField state={state} defaultValue={defaults.participation} />
      <Field name="fullName" label="Nome como deve sair no certificado" state={state} defaultValue={defaults.fullName} autoComplete="name" />
      <Field name="phone" label="WhatsApp com DDD" state={state} defaultValue={defaults.phone} type="tel" inputMode="tel" autoComplete="tel" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="essenciaWhen" label="Quando você cursou o Essência?" state={state} defaultValue={defaults.essenciaWhen} placeholder="Ex.: 1º semestre de 2025" />
        <Field name="caminhoWhen" label="Quando você cursou o Caminho?" state={state} defaultValue={defaults.caminhoWhen} placeholder="Ex.: 1º semestre de 2026" />
      </div>
      <Note state={state} defaultValue={defaults.note} />
      {state.error ? <Alert variant="danger">{state.error}</Alert> : null}
      <Button type="submit" className="w-full sm:w-auto" isLoading={pending}>
        {submitLabel}
      </Button>
    </form>
  );
}

export function PreviousSignupForm() {
  const [state, action, pending] = useActionState(submitPreviousSignup, {} as SignupFormState);
  if (state.success) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <p className="text-4xl" aria-hidden="true">
          ✅
        </p>
        <h2 className="text-lg font-semibold text-neutral-900">Inscrição recebida</h2>
        <p className="text-sm text-neutral-700">
          A coordenação vai conferir sua conclusão e confirmar com você pelo WhatsApp informado. Ela só vale depois dessa confirmação.
        </p>
        <p className="text-xs text-neutral-500">Não precisa enviar de novo.</p>
      </div>
    );
  }
  return (
    <form action={action} key={JSON.stringify(state.values ?? {})} className="flex flex-col gap-4" noValidate>
      <ParticipationField state={state} />
      <Field name="fullName" label="Nome completo (como deve sair no certificado)" state={state} autoComplete="name" />
      <Field name="cpf" label="CPF" state={state} inputMode="numeric" placeholder="000.000.000-00" autoComplete="off" />
      <Field name="phone" label="WhatsApp com DDD" state={state} type="tel" inputMode="tel" placeholder="(62) 90000-0000" autoComplete="tel" />
      <Field name="vozWhen" label="Quando você cursou o Voz?" state={state} placeholder="Ex.: 1º semestre de 2026, aos sábados" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="essenciaWhen" label="E o Essência?" state={state} placeholder="Ex.: 1º semestre de 2025" />
        <Field name="caminhoWhen" label="E o Caminho?" state={state} placeholder="Ex.: 2º semestre de 2025" />
      </div>
      <Note state={state} />
      {/* Campo-isca para robôs; pessoas não o veem. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] size-px" />
      {state.error ? <Alert variant="danger">{state.error}</Alert> : null}
      <Button type="submit" className="w-full" isLoading={pending}>
        Enviar minha inscrição
      </Button>
      <p className="text-center text-xs text-neutral-400">Seus dados são usados só para a organização da formatura da Escola Makários.</p>
    </form>
  );
}
