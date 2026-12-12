import type { GitHubEvent, GitHubRepo, GitHubUser } from "./github";

export interface LanguageStat {
  language: string;
  count: number;
  percentage: number;
}

export interface FeaturedRepo {
  name: string;
  description: string | null;
  htmlUrl: string;
  stars: number;
  language: string | null;
}

export interface RhythmStat {
  peakWeekday: string;
  peakTimeSlot: string;
  totalEventsAnalyzed: number;
  note: string;
}

export interface WrappedMetrics {
  username: string;
  name: string;
  avatarUrl: string;
  bio: string | null;
  profileUrl: string;
  year: number;
  numbers: {
    publicRepos: number;
    followers: number;
    totalStars: number;
  };
  topLanguages: LanguageStat[];
  featuredRepo: FeaturedRepo | null;
  rhythm: RhythmStat;
}

const WEEKDAYS_PT = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

// Converte a hora (0-23) em uma faixa legível do dia
function getTimeSlotLabel(hour: number): string {
  if (hour >= 0 && hour < 6) return "Madrugada (00h–06h)";
  if (hour >= 6 && hour < 12) return "Manhã (06h–12h)";
  if (hour >= 12 && hour < 18) return "Tarde (12h–18h)";
  return "Noite (18h–00h)";
}

/*
 * Consolida os dados brutos do GitHub nas métricas exibidas pelas 5 telas
 * da retrospectiva (números, top 5 linguagens, repositório destaque e ritmo).
 */
export function calculateWrappedMetrics(
  user: GitHubUser,
  repos: GitHubRepo[],
  events: GitHubEvent[],
  year?: number
): WrappedMetrics {
  const targetYear = year ?? new Date().getFullYear();
  // Soma as estrelas de todos os repositórios retornados
  const totalStars = repos.reduce(
    (sum, repo) => sum + (repo.stargazers_count || 0),
    0
  );

  // Agrupa os repositórios pela linguagem principal para montar o Top 5
  const langCounts = new Map<string, number>();
  let reposWithLang = 0;
  for (const repo of repos) {
    if (repo.language) {
      reposWithLang += 1;
      langCounts.set(repo.language, (langCounts.get(repo.language) ?? 0) + 1);
    }
  }

  const topLanguages: LanguageStat[] = Array.from(langCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([language, count]) => ({
      language,
      count,
      percentage:
        reposWithLang > 0 ? Math.round((count / reposWithLang) * 100) : 0,
    }));

  // Seleciona o repositório com maior número de estrelas
  const sortedByStars = [...repos].sort(
    (a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0)
  );
  const topRepo = sortedByStars[0] ?? null;
  const featuredRepo: FeaturedRepo | null = topRepo
    ? {
        name: topRepo.name,
        description: topRepo.description,
        htmlUrl: topRepo.html_url,
        stars: topRepo.stargazers_count,
        language: topRepo.language,
      }
    : null;

  // Analisa os eventos públicos dos últimos 30 dias (até 300) por dia da semana e faixa horária
  const weekdayCounts = new Map<string, number>();
  const slotCounts = new Map<string, number>();

  for (const ev of events) {
    const date = new Date(ev.created_at);
    if (Number.isNaN(date.getTime())) continue;
    const day = WEEKDAYS_PT[date.getDay()];
    const slot = getTimeSlotLabel(date.getHours());
    weekdayCounts.set(day, (weekdayCounts.get(day) ?? 0) + 1);
    slotCounts.set(slot, (slotCounts.get(slot) ?? 0) + 1);
  }

  const peakWeekday =
    Array.from(weekdayCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    "Sem eventos recentes";

  const peakTimeSlot =
    Array.from(slotCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    "Sem eventos recentes";

  return {
    username: user.login,
    name: user.name || user.login,
    avatarUrl: user.avatar_url,
    bio: user.bio,
    profileUrl: user.html_url,
    year: targetYear,
    numbers: {
      publicRepos: user.public_repos,
      followers: user.followers,
      totalStars,
    },
    topLanguages,
    featuredRepo,
    rhythm: {
      peakWeekday,
      peakTimeSlot,
      totalEventsAnalyzed: events.length,
      note: "A API pública de eventos do GitHub cobre apenas os últimos 30 dias (até 300 eventos).",
    },
  };
}
