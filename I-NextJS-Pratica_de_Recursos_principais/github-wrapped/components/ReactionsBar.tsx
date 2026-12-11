"use client";

import { useActionState } from "react";
import { reagir, type ActionState } from "@/lib/actions";
import type { ReactionCounts, ReactionKind } from "@/lib/wrapped";

const REACTION_ITEMS: Array<{
  kind: ReactionKind;
  emoji: string;
  label: string;
}> = [
  { kind: "fogo", emoji: "🔥", label: "Fogo" },
  { kind: "palmas", emoji: "👏", label: "Palmas" },
  { kind: "uau", emoji: "🤯", label: "Uau" },
];

const INITIAL_STATE: ActionState = { error: null, ok: false, lastKind: null };

/*
 * Barra de reações interativa na tela de Resumo.
 * Usa useActionState com a Server Action 'reagir' e exibe estado pendente.
 */
export function ReactionsBar({
  wrappedId,
  username,
  counts,
}: {
  wrappedId: string;
  username: string;
  counts: ReactionCounts;
}) {
  const [state, formAction, isPending] = useActionState(reagir, INITIAL_STATE);

  return (
    <form action={formAction} className="rounded-2xl bg-[#E9F1FA] p-4">
      <input type="hidden" name="wrappedId" value={wrappedId} />
      <input type="hidden" name="username" value={username} />

      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Reações ({counts.total})
        </p>
        {isPending && (
          <span className="text-xs font-medium text-[#00ABE4]">
            Enviando...
          </span>
        )}
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {REACTION_ITEMS.map((item) => (
          <button
            key={item.kind}
            type="submit"
            name="kind"
            value={item.kind}
            disabled={isPending}
            className="flex flex-col items-center rounded-xl bg-white px-3 py-2 text-center shadow-xs transition hover:ring-2 hover:ring-[#00ABE4]/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="text-lg">{item.emoji}</span>
            <span className="mt-0.5 text-xs font-medium text-slate-600">
              {item.label}
            </span>
            <span className="text-sm font-bold text-[#00ABE4]">
              {counts[item.kind]}
            </span>
          </button>
        ))}
      </div>

      {state.error && (
        <p className="mt-2 text-xs font-medium text-red-600">{state.error}</p>
      )}
    </form>
  );
}
