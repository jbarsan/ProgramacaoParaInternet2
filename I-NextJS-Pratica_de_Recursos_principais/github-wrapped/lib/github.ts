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

export class GitHubNotFoundError extends Error {
  constructor(username: string) {
    super(`Usuário "${username}" não encontrado no GitHub.`);
    this.name = "GitHubNotFoundError";
  }
}

export class GitHubApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
  }
}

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

async function fetchGitHubJson<T>(url: string, username: string): Promise<T> {
  const res = await fetch(url, {
    headers: getGitHubHeaders(),
    cache: "no-store",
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

export async function fetchGitHubProfileData(username: string): Promise<{
  user: GitHubUser;
  repos: GitHubRepo[];
  events: GitHubEvent[];
}> {
  const cleanUser = encodeURIComponent(username.trim());
  const baseUrl = "https://api.github.com";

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
