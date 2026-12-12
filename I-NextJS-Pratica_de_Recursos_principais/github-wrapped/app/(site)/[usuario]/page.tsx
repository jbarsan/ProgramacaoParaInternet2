import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RefreshButton } from "@/components/RefreshButton";
import { ViewTracker } from "@/components/ViewTracker";
import { fetchGitHubProfileData, GitHubNotFoundError } from "@/lib/github";
import { calculateWrappedMetrics } from "@/lib/metrics";
import { getWrappedByUsername, upsertWrapped } from "@/lib/wrapped";

/*
 * Carrega a capa do usuário: busca no Supabase primeiro e, se ainda não existir,
 * consulta o GitHub, calcula as métricas e persiste no banco.
 */
async function CapaContent({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  let record = await getWrappedByUsername(usuario);

  if (!record) {
    let ghData;
    try {
      ghData = await fetchGitHubProfileData(usuario);
    } catch (err) {
      // Usuário inexistente no GitHub (404) aciona a página not-found.tsx
      if (err instanceof GitHubNotFoundError) {
        notFound();
      }
      // Outros erros (403/429/rede) propagam para o error.tsx
      throw err;
    }
    const metrics = calculateWrappedMetrics(
      ghData.user,
      ghData.repos,
      ghData.events
    );
    record = await upsertWrapped(metrics);
  }

  const { data } = record;

  return (
    <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
      <ViewTracker username={data.username} />
      <Image
        src={data.avatarUrl}
        alt={data.name}
        width={96}
        height={96}
        className="mx-auto rounded-full ring-4 ring-[#E9F1FA]"
      />
      <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
        GitHub Wrapped {data.year}
      </p>
      <h1 className="mt-1 text-3xl font-bold text-slate-900">{data.name}</h1>
      <p className="text-sm text-slate-500">@{data.username}</p>
      {data.bio && <p className="mt-3 text-sm text-slate-600">{data.bio}</p>}

      <div className="mt-8 flex flex-col gap-3">
        <Link
          href={`/${data.username}/numeros`}
          className="rounded-full bg-[#00ABE4] px-6 py-3 font-semibold text-white transition hover:opacity-90"
        >
          Começar
        </Link>
        <Link
          href={`/${data.username}/compartilhar`}
          className="rounded-full border border-[#00ABE4] px-6 py-3 text-sm font-semibold text-[#00ABE4] transition hover:bg-[#E9F1FA]"
        >
          Compartilhar
        </Link>
        <RefreshButton username={data.username} />
        <Link href="/" className="mt-2 text-xs text-slate-500 hover:underline">
          Voltar para Home
        </Link>
      </div>
    </div>
  );
}

/*
 * Página de capa (/[usuario]).
 * Isola a leitura de params dentro de <Suspense> para compatibilidade com cacheComponents.
 */
export default function UsuarioCapaPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#E9F1FA] px-6 py-12 text-slate-900">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
            Carregando retrospectiva...
          </div>
        }
      >
        <CapaContent params={params} />
      </Suspense>
    </main>
  );
}
