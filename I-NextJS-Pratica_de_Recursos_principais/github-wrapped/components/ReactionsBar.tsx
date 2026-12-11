"use client";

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

/*
 * Barra de reações exibida na tela de Resumo.
 * Será conectada à Server Action 'reagir' via useActionState na Etapa 9.
 */
export function ReactionsBar({
  counts,
}: {
  wrappedId: string;
  username: string;
  counts: ReactionCounts;
}) {
  return (
    <div className="rounded-2xl bg-[#E9F1FA] p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
        Reações ({counts.total})
      </p>
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {REACTION_ITEMS.map((item) => (
          <div
            key={item.kind}
            className="flex flex-col items-center rounded-xl bg-white px-3 py-2 text-center shadow-xs"
          >
            <span className="text-lg">{item.emoji}</span>
            <span className="mt-0.5 text-xs font-medium text-slate-600">
              {item.label}
            </span>
            <span className="text-sm font-bold text-[#00ABE4]">
              {counts[item.kind]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
