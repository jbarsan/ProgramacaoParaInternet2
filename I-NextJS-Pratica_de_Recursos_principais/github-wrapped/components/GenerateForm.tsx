"use client";

import { useActionState } from "react";
import { gerarWrapped, type ActionState } from "@/lib/actions";

const INITIAL_STATE: ActionState = { error: null };

/*
 * Formulário da Home (Client Component) conectado à Server Action gerarWrapped
 * via useActionState, exibindo estado pendente e mensagens de erro do servidor.
 */
export function GenerateForm() {
  const [state, formAction, isPending] = useActionState(
    gerarWrapped,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          name="username"
          required
          disabled={isPending}
          placeholder="Ex: octocat, torvalds, vercel"
          aria-label="Usuário do GitHub"
          className="flex-1 rounded-full border border-slate-200 bg-[#E9F1FA]/50 px-5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00ABE4] focus:bg-white focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-[#00ABE4] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Gerando..." : "Gerar Wrapped"}
        </button>
      </div>
      {state.error && (
        <p className="text-xs font-medium text-red-600">{state.error}</p>
      )}
    </form>
  );
}
