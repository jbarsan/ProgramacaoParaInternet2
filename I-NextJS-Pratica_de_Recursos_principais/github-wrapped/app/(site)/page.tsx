import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#E9F1FA] text-slate-900">
      <div className="mx-auto flex max-w-4xl flex-col gap-8 px-6 py-16">
        <header className="flex items-center justify-between">
          <span className="text-xl font-bold tracking-tight text-[#00ABE4]">
            GitHub Wrapped
          </span>
          <nav className="flex gap-4 text-sm font-medium">
            <Link
              href="/ranking"
              className="rounded-full bg-white px-4 py-2 text-slate-700 shadow-sm transition hover:text-[#00ABE4]"
            >
              Ranking
            </Link>
          </nav>
        </header>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Sua retrospectiva do GitHub em estilo stories
          </h1>
          <p className="mt-2 text-slate-600">
            Etapa 1 (Roteamento): rotas estáticas, dinâmicas, route group{" "}
            <code>(site)</code> e intercepting route configuradas.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/octocat"
              className="rounded-full bg-[#00ABE4] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Ver exemplo: /octocat
            </Link>
            <Link
              href="/ranking"
              className="rounded-full border border-[#00ABE4] px-5 py-2.5 text-sm font-semibold text-[#00ABE4] transition hover:bg-[#E9F1FA]"
            >
              Ir para /ranking
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
