import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/Skeletons";
import {
  getMostReactedWrappeds,
  getMostViewedWrappeds,
} from "@/lib/wrapped";

/*
 * Lista os 10 Wrappeds mais vistos diretamente do Supabase (via cache).
 */
async function MostViewedSection() {
  const items = await getMostViewedWrappeds(10);

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">Mais vistos</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Nenhum registro ainda.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {items.map((item, idx) => (
            <li key={item.id}>
              <Link
                href={`/${item.username}`}
                className="flex items-center justify-between rounded-2xl bg-[#E9F1FA]/50 p-3 transition hover:bg-[#E9F1FA]"
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 text-center text-sm font-bold text-[#00ABE4]">
                    {idx + 1}
                  </span>
                  <Image
                    src={item.data.avatarUrl}
                    alt={item.data.name}
                    width={36}
                    height={36}
                    className="rounded-full"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.data.name}
                    </p>
                    <p className="text-xs text-slate-500">@{item.username}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#00ABE4]">
                  {item.views} views
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/*
 * Lista os 10 Wrappeds com mais reações diretamente do Supabase (via cache).
 */
async function MostReactedSection() {
  const items = await getMostReactedWrappeds(10);

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">Mais reagidos</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">Nenhum registro ainda.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {items.map((item, idx) => (
            <li key={item.id}>
              <Link
                href={`/${item.username}`}
                className="flex items-center justify-between rounded-2xl bg-[#E9F1FA]/50 p-3 transition hover:bg-[#E9F1FA]"
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 text-center text-sm font-bold text-[#00ABE4]">
                    {idx + 1}
                  </span>
                  <Image
                    src={item.data.avatarUrl}
                    alt={item.data.name}
                    width={36}
                    height={36}
                    className="rounded-full"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.data.name}
                    </p>
                    <p className="text-xs text-slate-500">@{item.username}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#00ABE4]">
                  {item.reactionTotal} reações
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/*
 * Página de Ranking (/ranking) com dois <Suspense> independentes para streaming paralelo.
 */
export default function RankingPage() {
  return (
    <main className="min-h-screen bg-[#E9F1FA] text-slate-900">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-14">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Ranking</h1>
            <p className="text-sm text-slate-600">
              Wrappeds mais vistos e mais reagidos da comunidade.
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#00ABE4] shadow-xs"
          >
            Voltar para Home
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Suspense
            fallback={
              <section className="rounded-3xl bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-bold text-slate-900">
                  Mais vistos
                </h2>
                <ListSkeleton rows={5} />
              </section>
            }
          >
            <MostViewedSection />
          </Suspense>

          <Suspense
            fallback={
              <section className="rounded-3xl bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-bold text-slate-900">
                  Mais reagidos
                </h2>
                <ListSkeleton rows={5} />
              </section>
            }
          >
            <MostReactedSection />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
