import Link from "next/link";
import { Suspense } from "react";

const TELAS = ["numeros", "linguagens", "destaque", "ritmo", "resumo"] as const;

async function TelaContent({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;
  const idx = TELAS.indexOf(tela as (typeof TELAS)[number]);
  const prev = idx > 0 ? TELAS[idx - 1] : null;
  const next = idx >= 0 && idx < TELAS.length - 1 ? TELAS[idx + 1] : null;

  return (
    <div className="flex flex-col justify-between gap-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
          @{usuario} · Tela {idx >= 0 ? idx + 1 : "?"} de {TELAS.length}
        </p>
        <h1 className="mt-2 text-2xl font-bold capitalize text-slate-900">
          {tela}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Rota dinâmica <code>/[usuario]/[tela]</code> dentro do layout
          persistente do player.
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        {prev ? (
          <Link
            href={`/${usuario}/${prev}`}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-[#E9F1FA]"
          >
            ← Anterior
          </Link>
        ) : (
          <Link
            href={`/${usuario}`}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-[#E9F1FA]"
          >
            ← Capa
          </Link>
        )}

        {next ? (
          <Link
            href={`/${usuario}/${next}`}
            className="rounded-full bg-[#00ABE4] px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Próxima →
          </Link>
        ) : (
          <Link
            href={`/${usuario}/compartilhar`}
            className="rounded-full bg-[#00ABE4] px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Compartilhar
          </Link>
        )}
      </div>
    </div>
  );
}

export default function TelaPage({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-slate-500">
          Carregando tela...
        </div>
      }
    >
      <TelaContent params={params} />
    </Suspense>
  );
}
