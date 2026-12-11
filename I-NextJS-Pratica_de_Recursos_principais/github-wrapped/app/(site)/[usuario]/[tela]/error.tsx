"use client";

import Link from "next/link";

/*
 * Error Boundary específico das telas da retrospectiva (/[usuario]/[tela]).
 * Permite tentar novamente com reset() sem sair do layout do player.
 */
export default function TelaError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
        Erro na retrospectiva
      </p>
      <h2 className="mt-2 text-xl font-bold text-slate-900">
        Algo deu errado ao carregar esta tela
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        {error.message ||
          "Falha de comunicação ou limite de requisições da API do GitHub."}
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-[#00ABE4] px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Tentar de novo
        </button>
        <Link
          href="/"
          className="rounded-full border border-slate-200 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-[#E9F1FA]"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
