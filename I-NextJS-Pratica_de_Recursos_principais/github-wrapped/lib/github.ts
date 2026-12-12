import { cacheLife, cacheTag } from "next/cache";

export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  html_url: string;
}

export interface GitHubRepo {
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
}

export interface GitHubEvent {
  id: string;
  type: string;
  created_at: string;
}

// Erro lançado quando o usuário não existe no GitHub (HTTP 404), permitindo acionar notFound()
export class GitHubNotFoundError extends Error {
  constructor(username: string) {
    super(`Usuário "${username}" não encontrado no GitHub.`);
    this.name = "GitHubNotFoundError";
  }
}

/*
 * Verifica se um erro representa usuário não encontrado (404),
 * funcionando mesmo após serialização em fronteiras 'use cache'.
 */
export function isGitHubNotFoundError(err: unknown): boolean {
  if (err instanceof GitHubNotFoundError) return true;
  if (err instanceof Error) {
    return (
      err.name === "GitHubNotFoundError" ||
      err.message.includes("não encontrado no GitHub")
    );
  }
  return false;
}

// Erro lançado quando a API do GitHub falha ou atinge o limite de requisições (HTTP 403/429)
export class GitHubApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
  }
}

/*
 * Monta os cabeçalhos HTTP para a API REST do GitHub no servidor,
 * anexando o token pessoal (GITHUB_TOKEN) sem expô-lo ao navegador.
 */
function getGitHubHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "github-wrapped-nextjs",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

/*
 * Executa uma requisição GET tipada na API do GitHub e traduz
 * códigos de erro HTTP para exceções específicas da aplicação.
 */
async function fetchGitHubJson<T>(url: string, username: string): Promise<T> {
  const res = await fetch(url, {
    headers: getGitHubHeaders(),
  });

  if (res.status === 404) {
    throw new GitHubNotFoundError(username);
  }

  if (res.status === 403 || res.status === 429) {
    throw new GitHubApiError(
      res.status,
      "Limite de requisições da API do GitHub atingido. Tente novamente em instantes."
    );
  }

  if (!res.ok) {
    throw new GitHubApiError(
      res.status,
      `Erro ao consultar a API do GitHub (HTTP ${res.status}).`
    );
  }

  return res.json() as Promise<T>;
}

/*
 * Busca perfil, repositórios (até 100) e eventos públicos recentes (até 300)
 * em paralelo na API do GitHub. Usa 'use cache' por horas e tags por usuário
 * para evitar chamadas repetidas e permitir invalidação sob demanda.
 */
export async function fetchGitHubProfileData(username: string): Promise<{
  user: GitHubUser;
  repos: GitHubRepo[];
  events: GitHubEvent[];
}> {
  "use cache";
  const normalized = username.trim().toLowerCase();
  cacheLife("hours");
  cacheTag(`github-${normalized}`, `wrapped-${normalized}`);

  const cleanUser = encodeURIComponent(username.trim());
  const baseUrl = "https://api.github.com";

  // Dispara todas as chamadas em paralelo; páginas 2 e 3 de eventos falham silenciosamente se vazias
  const [user, repos, eventsPage1, eventsPage2, eventsPage3] =
    await Promise.all([
      fetchGitHubJson<GitHubUser>(`${baseUrl}/users/${cleanUser}`, username),
      fetchGitHubJson<GitHubRepo[]>(
        `${baseUrl}/users/${cleanUser}/repos?per_page=100&sort=updated`,
        username
      ),
      fetchGitHubJson<GitHubEvent[]>(
        `${baseUrl}/users/${cleanUser}/events/public?per_page=100&page=1`,
        username
      ),
      fetchGitHubJson<GitHubEvent[]>(
        `${baseUrl}/users/${cleanUser}/events/public?per_page=100&page=2`,
        username
      ).catch(() => [] as GitHubEvent[]),
      fetchGitHubJson<GitHubEvent[]>(
        `${baseUrl}/users/${cleanUser}/events/public?per_page=100&page=3`,
        username
      ).catch(() => [] as GitHubEvent[]),
    ]);

  return {
    user,
    repos,
    events: [...eventsPage1, ...eventsPage2, ...eventsPage3].slice(0, 300),
  };
}
