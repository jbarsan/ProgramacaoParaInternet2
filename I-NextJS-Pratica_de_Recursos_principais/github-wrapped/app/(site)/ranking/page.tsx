import Link from "next/link";

export default function RankingPage() {
  return (
    <main className="min-h-screen bg-[#E9F1FA] text-slate-900">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-16">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900">Ranking</h1>
          <Link
            href="/"
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#00ABE4] shadow-sm"
          >
            Voltar para Home
          </Link>
        </div>
        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <p className="text-slate-600">
            Aqui ficarão os Wrappeds mais vistos e mais reagidos.
          </p>
        </section>
      </div>
    </main>
  );
}
