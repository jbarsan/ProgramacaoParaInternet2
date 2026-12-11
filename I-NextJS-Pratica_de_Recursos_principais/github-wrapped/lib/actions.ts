"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { fetchGitHubProfileData, GitHubNotFoundError } from "./github";
import { calculateWrappedMetrics } from "./metrics";
import { addReaction, upsertWrapped, type ReactionKind } from "./wrapped";

export interface ActionState {
  error: string | null;
  ok?: boolean;
  lastKind?: ReactionKind | null;
}

const VALID_KINDS: ReactionKind[] = ["fogo", "palmas", "uau"];

// Valida e normaliza o nome de usuário do GitHub recebido de um FormData
function parseUsername(raw: FormDataEntryValue | null): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/^@/, "");
  if (!cleaned || cleaned.length > 39 || !/^[a-zA-Z0-9-]+$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

/*
 * Server Action da Home: valida o usuário, busca os dados no GitHub,
 * salva a retrospectiva no Supabase, invalida as tags de cache e redireciona.
 */
export async function gerarWrapped(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const username = parseUsername(formData.get("username"));
  if (!username) {
    return {
      error: "Digite um usuário válido do GitHub (letras, números ou hífen).",
    };
  }

  const normalized = username.toLowerCase();

  try {
    const ghData = await fetchGitHubProfileData(username);
    const metrics = calculateWrappedMetrics(
      ghData.user,
      ghData.repos,
      ghData.events
    );
    await upsertWrapped(metrics);

    // Invalida o cache do usuário e do ranking para leitura imediata após o redirecionamento
    updateTag(`wrapped-${normalized}`);
    updateTag("ranking");
  } catch (err) {
    if (err instanceof GitHubNotFoundError) {
      return { error: `Usuário "${username}" não encontrado no GitHub.` };
    }
    return {
      error:
        err instanceof Error
          ? err.message
          : "Não foi possível gerar o Wrapped agora.",
    };
  }

  // redirect() deve ficar fora do try/catch porque lança um erro interno de controle do Next.js
  redirect(`/${encodeURIComponent(normalized)}`);
}

/*
 * Server Action de reações: valida o tipo ('fogo', 'palmas', 'uau'),
 * persiste no Supabase e chama updateTag para atualizar a contagem na tela imediatamente.
 */
export async function reagir(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const wrappedId = formData.get("wrappedId");
  const username = parseUsername(formData.get("username"));
  const kind = formData.get("kind");

  if (
    typeof wrappedId !== "string" ||
    !wrappedId ||
    !username ||
    typeof kind !== "string" ||
    !VALID_KINDS.includes(kind as ReactionKind)
  ) {
    return { error: "Dados de reação inválidos." };
  }

  const normalized = username.toLowerCase();
  const validKind = kind as ReactionKind;

  try {
    await addReaction(wrappedId, validKind);
    updateTag(`wrapped-${normalized}`);
    updateTag("ranking");
    return { error: null, ok: true, lastKind: validKind };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Falha ao registrar reação.",
    };
  }
}

/*
 * Server Action de atualização: invalida o cache do GitHub para o usuário,
 * busca os dados novamente, regrava no Supabase e atualiza as tags.
 */
export async function atualizarWrapped(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const username = parseUsername(formData.get("username"));
  if (!username) {
    return { error: "Usuário inválido para atualização." };
  }

  const normalized = username.toLowerCase();

  try {
    // Expira primeiro o cache da API do GitHub para forçar uma nova coleta
    updateTag(`github-${normalized}`);
    const ghData = await fetchGitHubProfileData(username);
    const metrics = calculateWrappedMetrics(
      ghData.user,
      ghData.repos,
      ghData.events
    );
    await upsertWrapped(metrics);

    updateTag(`wrapped-${normalized}`);
    updateTag("ranking");
    return { error: null, ok: true };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Erro ao atualizar dados do GitHub.",
    };
  }
}
