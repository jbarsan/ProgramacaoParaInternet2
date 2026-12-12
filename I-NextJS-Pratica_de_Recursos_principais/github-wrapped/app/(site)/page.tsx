import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CompareForm } from "@/components/CompareForm";
import { GenerateForm } from "@/components/GenerateForm";
import { ListSkeleton } from "@/components/Skeletons";
import { getMostReactedWrappeds, getMostViewedWrappeds } from "@/lib/wrapped";

/*
 * Server Component assíncrono que busca os Wrappeds mais vistos no Supabase.
 * Fica dentro de um <Suspense> próprio para fazer streaming independente.
 */
async function MostViewedList() {
  const wrappeds = await getMostViewedWrappeds(6);

  if (wrappeds.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Nenhum Wrapped gerado ainda. Seja o primeiro!
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {wrappeds.map((item) => (
        <Link
          key={item.id}
          href={`/${item.username}`}
          className="flex items-center justify-between rounded-2xl border border-slate-100 bg-[#E9F1FA]/50 p-4 transition hover:border-[#00ABE4]/40 hover:bg-[#E9F1FA]"
        >
          <div className="flex items-center gap-3">
            <Image
              src={item.data.avatarUrl}
              alt={item.data.name}
              width={40}
              height={40}
              className="rounded-full ring-2 ring-white"
            />
            <div>
              <p className="font-semibold text-slate-900">{item.data.name}</p>
              <p className="text-xs text-slate-500">@{item.username}</p>
            </div>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#00ABE4]">
            {item.views} views
          </span>
        </Link>
      ))}
    </div>
  );
}

/*
 * Server Component assíncrono que busca os Wrappeds mais reagidos no Supabase.
 * Fica dentro de um segundo <Suspense> independente na Home.
 */
async function MostReactedList() {
  const wrappeds = await getMostReactedWrappeds(4);

  if (wrappeds.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        Nenhuma reação registrada ainda.
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {wrappeds.map((item) => (
        <Link
          key={item.id}
          href={`/${item.username}`}
          className="flex items-center justify-between rounded-2xl border border-slate-100 bg-[#E9F1FA]/50 p-4 transition hover:border-[#00ABE4]/40 hover:bg-[#E9F1FA]"
        >
          <div className="flex items-center gap-3">
            <Image
              src={item.data.avatarUrl}
              alt={item.data.name}
              width={40}
              height={40}
              className="rounded-full ring-2 ring-white"
            />
            <div>
              <p className="font-semibold text-slate-900">{item.data.name}</p>
              <p className="text-xs text-slate-500">@{item.username}</p>
            </div>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#00ABE4]">
            {item.reactionTotal} reações
          </span>
        </Link>
      ))}
    </div>
  );
}

/*
 * Banner exibido quando o proxy.ts redireciona um visitante não autenticado de /meus-wrappeds.
 */
async function AuthNotice({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string }>;
}) {
  const { auth } = await searchParams;
  if (auth !== "required") return null;

  return (
    <div className="rounded-2xl border border-[#00ABE4]/30 bg-white px-5 py-3 text-sm text-slate-700 shadow-xs">
      Faça login com sua conta do GitHub para acessar a área{" "}
      <strong>Meus Wrappeds</strong>.
    </div>
  );
}

/*
 * Página inicial (/) — Server Component com formulário client-side e duas listas em streaming.
 */
export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#E9F1FA] text-slate-900">
      <div className="mx-auto flex max-w-4xl flex-col gap-8 px-6 py-10">
        <Suspense fallback={null}>
          <AuthNotice searchParams={searchParams} />
        </Suspense>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <span className="inline-block rounded-full bg-[#E9F1FA] px-3 py-1 text-xs font-semibold text-[#00ABE4]">
            Retrospectiva anual
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Sua atividade no GitHub em formato de stories
          </h1>
          <p className="mt-2 text-slate-600">
            Digite um usuário do GitHub para gerar sua retrospectiva pública,
            descobrir suas linguagens favoritas e compartilhar o resultado.
          </p>

          <GenerateForm />
        </section>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Comparar dois usuários
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Coloque dois perfis do GitHub lado a lado para comparar repositórios,
            seguidores e estrelas.
          </p>
          <CompareForm />
        </section>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Wrappeds mais vistos
            </h2>
            <Link
              href="/ranking"
              className="text-sm font-semibold text-[#00ABE4] hover:underline"
            >
              Ver ranking completo →
            </Link>
          </div>
          <Suspense fallback={<ListSkeleton rows={4} />}>
            <MostViewedList />
          </Suspense>
        </section>

        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Wrappeds mais reagidos
            </h2>
            <Link
              href="/ranking"
              className="text-sm font-semibold text-[#00ABE4] hover:underline"
            >
              Ver ranking completo →
            </Link>
          </div>
          <Suspense fallback={<ListSkeleton rows={4} />}>
            <MostReactedList />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
