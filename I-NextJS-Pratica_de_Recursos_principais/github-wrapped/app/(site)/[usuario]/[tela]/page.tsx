import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReactionsBar } from "@/components/ReactionsBar";
import { fetchGitHubProfileData, GitHubNotFoundError } from "@/lib/github";
import { calculateWrappedMetrics } from "@/lib/metrics";
import {
  getReactionCounts,
  getWrappedByUsername,
  upsertWrapped,
} from "@/lib/wrapped";

const TELAS = ["numeros", "linguagens", "destaque", "ritmo", "resumo"] as const;

/*
 * Server Component que carrega os dados da retrospectiva e renderiza
 * o conteúdo correspondente à tela ativa ('numeros', 'linguagens', 'destaque', 'ritmo' ou 'resumo').
 */
async function TelaContent({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;
  const idx = TELAS.indexOf(tela as (typeof TELAS)[number]);

  // Se o segmento [tela] não for uma das 5 telas válidas, exibe 404
  if (idx === -1) {
    notFound();
  }
  const prev = idx > 0 ? TELAS[idx - 1] : null;
  const next = idx >= 0 && idx < TELAS.length - 1 ? TELAS[idx + 1] : null;

  // Tenta ler do banco primeiro; se não existir ainda, busca do GitHub e persiste
  let record = await getWrappedByUsername(usuario);
  if (!record) {
    let ghData;
    try {
      ghData = await fetchGitHubProfileData(usuario);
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
    record = await upsertWrapped(metrics);
  }

  const { data } = record;
  // As reações só precisam ser carregadas na última tela (resumo)
  const reactionCounts =
    tela === "resumo" ? await getReactionCounts(record.id, data.username) : null;

  return (
    <div className="flex flex-col justify-between gap-7">
      {tela === "numeros" && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
            Números do ano · {data.year}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Sua presença no GitHub
          </h1>
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-[#E9F1FA] p-4">
              <p className="text-2xl font-extrabold text-[#00ABE4]">
                {data.numbers.publicRepos}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                Repositórios
              </p>
            </div>
            <div className="rounded-2xl bg-[#E9F1FA] p-4">
              <p className="text-2xl font-extrabold text-[#00ABE4]">
                {data.numbers.followers}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                Seguidores
              </p>
            </div>
            <div className="rounded-2xl bg-[#E9F1FA] p-4">
              <p className="text-2xl font-extrabold text-[#00ABE4]">
                {data.numbers.totalStars}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                Estrelas
              </p>
            </div>
          </div>
        </div>
      )}

      {tela === "linguagens" && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
            Linguagens
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Top 5 mais usadas
          </h1>
          {data.topLanguages.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Nenhuma linguagem principal identificada nos repositórios.
            </p>
          ) : (
            <ul className="mt-5 flex flex-col gap-3">
              {data.topLanguages.map((lang) => (
                <li key={lang.language}>
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-slate-800">{lang.language}</span>
                    <span className="text-[#00ABE4]">
                      {lang.percentage}% ({lang.count})
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#E9F1FA]">
                    <div
                      className="h-full rounded-full bg-[#00ABE4]"
                      style={{ width: `${lang.percentage}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tela === "destaque" && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
            Repositório destaque
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            O mais estrelado
          </h1>
          {data.featuredRepo ? (
            <div className="mt-5 rounded-2xl bg-[#E9F1FA] p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {data.featuredRepo.name}
                </h2>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#00ABE4]">
                  ★ {data.featuredRepo.stars}
                </span>
              </div>
              {data.featuredRepo.description && (
                <p className="mt-2 text-sm text-slate-600">
                  {data.featuredRepo.description}
                </p>
              )}
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {data.featuredRepo.language ?? "Sem linguagem definida"}
                </span>
                <a
                  href={data.featuredRepo.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#00ABE4] hover:underline"
                >
                  Abrir no GitHub →
                </a>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              Nenhum repositório público encontrado.
            </p>
          )}
        </div>
      )}

      {tela === "ritmo" && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
            Ritmo de atividade
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Quando você mais codou
          </h1>
          <div className="mt-5 grid gap-3">
            <div className="rounded-2xl bg-[#E9F1FA] p-4">
              <p className="text-xs text-slate-500">Dia mais ativo</p>
              <p className="mt-1 text-xl font-bold text-[#00ABE4]">
                {data.rhythm.peakWeekday}
              </p>
            </div>
            <div className="rounded-2xl bg-[#E9F1FA] p-4">
              <p className="text-xs text-slate-500">Faixa de horário</p>
              <p className="mt-1 text-xl font-bold text-[#00ABE4]">
                {data.rhythm.peakTimeSlot}
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            {data.rhythm.note} ({data.rhythm.totalEventsAnalyzed} eventos
            analisados).
          </p>
        </div>
      )}

      {tela === "resumo" && (
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
              Resumo {data.year}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {data.name} (@{data.username})
            </h1>
          </div>

          <div className="rounded-2xl bg-[#E9F1FA] p-4 text-sm text-slate-700">
            <p>
              <strong>{data.numbers.publicRepos}</strong> repos ·{" "}
              <strong>{data.numbers.totalStars}</strong> estrelas ·{" "}
              <strong>{data.numbers.followers}</strong> seguidores
            </p>
            {data.topLanguages[0] && (
              <p className="mt-1">
                Linguagem nº 1:{" "}
                <strong>{data.topLanguages[0].language}</strong>
              </p>
            )}
            {data.featuredRepo && (
              <p className="mt-1">
                Destaque: <strong>{data.featuredRepo.name}</strong> (★{" "}
                {data.featuredRepo.stars})
              </p>
            )}
          </div>

          {reactionCounts && (
            <ReactionsBar
              wrappedId={record.id}
              username={data.username}
              counts={reactionCounts}
            />
          )}
        </div>
      )}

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

/*
 * Rota dinâmica /[usuario]/[tela] com <Suspense> envolvendo o acesso a params.
 */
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
