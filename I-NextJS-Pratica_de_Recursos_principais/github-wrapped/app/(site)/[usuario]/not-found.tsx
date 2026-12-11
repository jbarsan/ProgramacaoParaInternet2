import Link from "next/link";

/*
 * Página 404 específica do segmento /[usuario], exibida quando notFound() é chamado.
 */
export default function UsuarioNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#E9F1FA] px-6 py-12 text-slate-900">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
          Erro 404
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Usuário não encontrado no GitHub
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Verifique se o nome de usuário foi digitado corretamente ou se a
          conta é pública.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-[#00ABE4] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Buscar outro usuário
          </Link>
        </div>
      </div>
    </main>
  );
}
