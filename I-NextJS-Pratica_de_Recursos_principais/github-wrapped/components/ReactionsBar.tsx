"use client";

import { useActionState, useEffect, useSyncExternalStore } from "react";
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

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

/*
 * Barra de reações interativa na tela de Resumo.
 * Usa useActionState com a Server Action 'reagir' e garante que o visitante
 * escolha apenas uma das 3 reações por Wrapped (persistido em localStorage).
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
  const storageKey = `wrapped-reaction-${wrappedId}`;

  // Lê a reação salva no localStorage de forma segura para hidratação SSR
  const storedKind = useSyncExternalStore<ReactionKind | null>(
    subscribeToStorage,
    () => {
      try {
        const val = window.localStorage.getItem(storageKey);
        return val === "fogo" || val === "palmas" || val === "uau" ? val : null;
      } catch {
        return null;
      }
    },
    () => null
  );

  // Persiste no localStorage quando a Server Action conclui com sucesso
  useEffect(() => {
    if (state.ok && state.lastKind) {
      try {
        window.localStorage.setItem(storageKey, state.lastKind);
      } catch {
        // Ignora indisponibilidade de localStorage
      }
    }
  }, [state.ok, state.lastKind, storageKey]);

  const chosenKind =
    state.ok && state.lastKind ? state.lastKind : storedKind;
  const hasReacted = chosenKind !== null;

  return (
    <form action={formAction} className="rounded-2xl bg-[#E9F1FA] p-4">
      <input type="hidden" name="wrappedId" value={wrappedId} />
      <input type="hidden" name="username" value={username} />

      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Reações ({counts.total})
        </p>
        {isPending ? (
          <span className="text-xs font-medium text-[#00ABE4]">
            Enviando...
          </span>
        ) : hasReacted ? (
          <span className="text-xs font-medium text-[#00ABE4]">
            Você já reagiu
          </span>
        ) : null}
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {REACTION_ITEMS.map((item) => {
          const isChosen = chosenKind === item.kind;
          return (
            <button
              key={item.kind}
              type="submit"
              name="kind"
              value={item.kind}
              disabled={isPending || hasReacted}
              className={`flex flex-col items-center rounded-xl bg-white px-3 py-2 text-center shadow-xs transition ${
                isChosen
                  ? "ring-2 ring-[#00ABE4]"
                  : "hover:ring-2 hover:ring-[#00ABE4]/50"
              } disabled:cursor-not-allowed disabled:opacity-75`}
            >
              <span className="text-lg">{item.emoji}</span>
              <span className="mt-0.5 text-xs font-medium text-slate-600">
                {item.label}
              </span>
              <span className="text-sm font-bold text-[#00ABE4]">
                {counts[item.kind]}
              </span>
            </button>
          );
        })}
      </div>

      {state.error && (
        <p className="mt-2 text-xs font-medium text-red-600">{state.error}</p>
      )}
    </form>
  );
}
