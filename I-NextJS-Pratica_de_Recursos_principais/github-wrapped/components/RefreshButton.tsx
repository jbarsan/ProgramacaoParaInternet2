"use client";

import { useActionState } from "react";
import { atualizarWrapped, type ActionState } from "@/lib/actions";

const INITIAL_STATE: ActionState = { error: null, ok: false };

/*
 * Botão "Atualizar dados" exibido na capa (/[usuario]).
 * Dispara a Server Action atualizarWrapped para rebuscar do GitHub e invalidar o cache.
 */
export function RefreshButton({ username }: { username: string }) {
  const [state, formAction, isPending] = useActionState(
    atualizarWrapped,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="flex flex-col items-center gap-1.5">
      <input type="hidden" name="username" value={username} />
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full border border-slate-200 px-6 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-[#E9F1FA] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Atualizando do GitHub..." : "Atualizar dados do GitHub"}
      </button>
      {state.ok && !isPending && (
        <span className="text-xs font-medium text-[#00ABE4]">
          Dados atualizados!
        </span>
      )}
      {state.error && (
        <span className="text-xs font-medium text-red-600">{state.error}</span>
      )}
    </form>
  );
}
