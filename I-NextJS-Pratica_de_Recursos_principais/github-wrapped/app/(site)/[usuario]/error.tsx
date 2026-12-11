"use client";

import Link from "next/link";

/*
 * Error Boundary da rota /[usuario] (precisa ser Client Component).
 * Captura falhas de API/limite de taxa e oferece reset() para tentar novamente.
 */
export default function UsuarioError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#E9F1FA] px-6 py-12 text-slate-900">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-red-500">
          Falha ao carregar
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Não foi possível carregar este Wrapped
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {error.message ||
            "A API do GitHub pode estar temporariamente indisponível ou com limite de requisições atingido."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-[#00ABE4] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Tentar de novo
          </button>
          <Link
            href="/"
            className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-[#E9F1FA]"
          >
            Ir para Home
          </Link>
        </div>
      </div>
    </main>
  );
}
