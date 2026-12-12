import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { fetchGitHubProfileData, GitHubNotFoundError } from "@/lib/github";
import { calculateWrappedMetrics } from "@/lib/metrics";
import {
  getWrappedByUsername,
  upsertWrapped,
  type WrappedRecord,
} from "@/lib/wrapped";

/*
 * Busca ou gera o Wrapped de um usuário para a comparação lado a lado.
 */
async function loadOrCreateWrapped(username: string): Promise<WrappedRecord> {
  const existing = await getWrappedByUsername(username);
  if (existing) return existing;

  let ghData;
  try {
    ghData = await fetchGitHubProfileData(username);
  } catch (err) {
    if (err instanceof GitHubNotFoundError) {
      notFound();
    }
    throw err;
  }

  const metrics = calculateWrappedMetrics(
    ghData.user,
    ghData.repos,
    ghData.events
  );
  return upsertWrapped(metrics);
}

/*
 * Exibe as métricas de dois usuários do GitHub lado a lado na rota /vs/[a]/[b].
 */
async function CompareContent({
  params,
}: {
  params: Promise<{ a: string; b: string }>;
}) {
  const { a, b } = await params;
  const [left, right] = await Promise.all([
    loadOrCreateWrapped(a),
    loadOrCreateWrapped(b),
  ]);

  const rows: Array<{
    label: string;
    valA: string | number;
    valB: string | number;
    winA?: boolean;
    winB?: boolean;
  }> = [
    {
      label: "Repositórios públicos",
      valA: left.data.numbers.publicRepos,
      valB: right.data.numbers.publicRepos,
      winA: left.data.numbers.publicRepos > right.data.numbers.publicRepos,
      winB: right.data.numbers.publicRepos > left.data.numbers.publicRepos,
    },
    {
      label: "Seguidores",
      valA: left.data.numbers.followers,
      valB: right.data.numbers.followers,
      winA: left.data.numbers.followers > right.data.numbers.followers,
      winB: right.data.numbers.followers > left.data.numbers.followers,
    },
    {
      label: "Total de estrelas",
      valA: left.data.numbers.totalStars,
      valB: right.data.numbers.totalStars,
      winA: left.data.numbers.totalStars > right.data.numbers.totalStars,
      winB: right.data.numbers.totalStars > left.data.numbers.totalStars,
    },
    {
      label: "Linguagem principal",
      valA: left.data.topLanguages[0]?.language ?? "—",
      valB: right.data.topLanguages[0]?.language ?? "—",
    },
    {
      label: "Repositório destaque",
      valA: left.data.featuredRepo
        ? `${left.data.featuredRepo.name} (★ ${left.data.featuredRepo.stars})`
        : "—",
      valB: right.data.featuredRepo
        ? `${right.data.featuredRepo.name} (★ ${right.data.featuredRepo.stars})`
        : "—",
    },
    {
      label: "Dia mais ativo",
      valA: left.data.rhythm.peakWeekday,
      valB: right.data.rhythm.peakWeekday,
    },
  ];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-14">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
            Comparativo
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            @{left.username} vs @{right.username}
          </h1>
        </div>
        <Link
          href="/"
          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#00ABE4] shadow-xs"
        >
          Voltar para Home
        </Link>
      </div>

      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-6 text-center">
          {[left, right].map((person) => (
            <Link
              key={person.id}
              href={`/${person.username}`}
              className="flex flex-col items-center rounded-2xl bg-[#E9F1FA]/50 p-4 transition hover:bg-[#E9F1FA]"
            >
              <Image
                src={person.data.avatarUrl}
                alt={person.data.name}
                width={64}
                height={64}
                className="rounded-full ring-2 ring-white"
              />
              <p className="mt-2 font-bold text-slate-900">
                {person.data.name}
              </p>
              <p className="text-xs text-[#00ABE4]">@{person.username}</p>
            </Link>
          ))}
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {rows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-3 items-center gap-2 py-3 text-center text-sm"
            >
              <span
                className={`font-semibold ${
                  row.winA ? "text-[#00ABE4]" : "text-slate-700"
                }`}
              >
                {row.valA}
              </span>
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                {row.label}
              </span>
              <span
                className={`font-semibold ${
                  row.winB ? "text-[#00ABE4]" : "text-slate-700"
                }`}
              >
                {row.valB}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/*
 * Rota dinâmica /vs/[a]/[b] com <Suspense> envolvendo o acesso a params.
 */
export default function ComparePage({
  params,
}: {
  params: Promise<{ a: string; b: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#E9F1FA] text-slate-900">
      <Suspense
        fallback={
          <div className="py-20 text-center text-sm text-slate-500">
            Carregando comparação...
          </div>
        }
      >
        <CompareContent params={params} />
      </Suspense>
    </main>
  );
}
