import Link from "next/link";
import { Suspense } from "react";

/*
 * Conteúdo da página completa de compartilhamento (/usuario/compartilhar).
 */
async function CompartilharContent({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  return (
    <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">
      <span className="inline-block rounded-full bg-[#E9F1FA] px-3 py-1 text-xs font-semibold text-[#00ABE4]">
        Página completa
      </span>
      <h1 className="mt-3 text-2xl font-bold">
        Compartilhar Wrapped de @{usuario}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Acessada diretamente pela URL <code>/{usuario}/compartilhar</code>.
      </p>
      <div className="mt-4 rounded-xl bg-[#E9F1FA] p-3 font-mono text-xs text-slate-700">
        /{usuario}
      </div>
      <div className="mt-6">
        <Link
          href={`/${usuario}`}
          className="inline-block rounded-full bg-[#00ABE4] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Voltar para a capa
        </Link>
      </div>
    </div>
  );
}

/*
 * Rota completa de compartilhamento (usada em acesso direto ou reload).
 */
export default function CompartilharPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#E9F1FA] px-6 py-12 text-slate-900">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
            Carregando...
          </div>
        }
      >
        <CompartilharContent params={params} />
      </Suspense>
    </main>
  );
}
