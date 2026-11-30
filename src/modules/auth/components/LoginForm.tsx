"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn, type SignInState } from "../actions/signIn";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { FormError } from "@/components/ui/FormError";
import { Alert } from "@/components/ui/Alert";

const initialState: SignInState = {};

export function LoginForm({ next }: { next?: string | null }) {
  const [state, formAction, isPending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900">Entrar</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Professor ou coordenação: entre com e-mail e senha. Aluno: use o código de acesso que você
          recebeu no primeiro acesso.
        </p>
      </div>

      {next === "/formatura" ? <Alert variant="info">Entre na sua conta para fazer a inscrição na formatura.</Alert> : null}
      {next?.startsWith("/avaliacoes/") ? <Alert variant="info">Entre na sua conta para fazer a avaliação.</Alert> : null}
      {next ? <input type="hidden" name="next" value={next} /> : null}
      {state.error ? <Alert variant="danger">{state.error}</Alert> : null}

      <div>
        <Label htmlFor="identifier">E-mail ou código de acesso</Label>
        <Input
          id="identifier"
          name="identifier"
          autoComplete="username"
          required
          hasError={Boolean(state.error)}
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Senha</Label>
          <Link
            href="/recuperar-senha"
            className="mb-1.5 text-xs font-medium text-brand-blue hover:underline"
          >
            Esqueci minha senha
          </Link>
        </div>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          required
          hasError={Boolean(state.error)}
        />
        <FormError message={state.error} />
      </div>

      <Button type="submit" isLoading={isPending} className="mt-2 w-full">
        Entrar
      </Button>

      <p className="text-center text-xs text-neutral-500">
        Seu acesso é criado por convite da coordenação da Escola Makários.
        Recebeu um convite?{" "}
        <Link href="/primeiro-acesso" className="font-medium text-brand-blue hover:underline">
          Complete seu primeiro acesso
        </Link>
        .
      </p>
    </form>
  );
}
