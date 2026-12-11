import Link from "next/link";
import { Suspense } from "react";

/*
 * Conteúdo do modal interceptado de compartilhamento.
 */
async function CompartilharModalContent({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  return (
    <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#E9F1FA] px-3 py-1 text-xs font-semibold text-[#00ABE4]">
          Intercepting Route (Modal)
        </span>
        <Link
          href={`/${usuario}`}
          className="rounded-full px-3 py-1 text-sm font-medium text-slate-500 hover:bg-[#E9F1FA]"
        >
          ✕
        </Link>
      </div>

      <h2 className="mt-4 text-2xl font-bold text-slate-900">
        Compartilhar @{usuario}
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Este modal foi aberto via intercepting route{" "}
        <code>@modal/(.)compartilhar</code>. Se você recarregar a página, verá
        a rota completa <code>/{usuario}/compartilhar</code>.
      </p>
      <div className="mt-4 rounded-xl bg-[#E9F1FA] p-3 font-mono text-xs text-slate-700">
        /{usuario}
      </div>
    </div>
  );
}

/*
 * Intercepting route (.)compartilhar dentro do slot @modal.
 * Intercepta navegações client-side para /[usuario]/compartilhar e exibe um modal.
 */
export default function CompartilharModal({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
            Carregando...
          </div>
        }
      >
        <CompartilharModalContent params={params} />
      </Suspense>
    </div>
  );
}
