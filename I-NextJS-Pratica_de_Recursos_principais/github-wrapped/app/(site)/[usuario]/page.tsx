import Link from "next/link";
import { Suspense } from "react";

async function CapaContent({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  return (
    <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
        GitHub Wrapped 2026
      </p>
      <h1 className="mt-2 text-3xl font-bold">@{usuario}</h1>
      <p className="mt-2 text-sm text-slate-600">
        Capa da retrospectiva (rota dinâmica <code>/[usuario]</code>).
      </p>

      <div className="mt-8 flex flex-col gap-3">
        <Link
          href={`/${usuario}/numeros`}
          className="rounded-full bg-[#00ABE4] px-6 py-3 font-semibold text-white transition hover:opacity-90"
        >
          Começar
        </Link>
        <Link
          href={`/${usuario}/compartilhar`}
          className="rounded-full border border-[#00ABE4] px-6 py-3 text-sm font-semibold text-[#00ABE4] transition hover:bg-[#E9F1FA]"
        >
          Compartilhar (abre modal)
        </Link>
        <Link href="/" className="mt-2 text-xs text-slate-500 hover:underline">
          Voltar para Home
        </Link>
      </div>
    </div>
  );
}

export default function UsuarioCapaPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#E9F1FA] px-6 py-12 text-slate-900">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
            Carregando capa...
          </div>
        }
      >
        <CapaContent params={params} />
      </Suspense>
    </main>
  );
}
