import { cacheLife, cacheTag } from "next/cache";
import { createServerSupabaseClient } from "./supabase";
import type { WrappedMetrics } from "./metrics";

export type ReactionKind = "fogo" | "palmas" | "uau";

export interface WrappedRecord {
  id: string;
  username: string;
  year: number;
  data: WrappedMetrics;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface ReactionCounts {
  fogo: number;
  palmas: number;
  uau: number;
  total: number;
}

/*
 * Busca direta no Supabase (sem 'use cache') para uso em API Routes que precisam
 * refletir imediatamente gravações recentes no banco.
 */
export async function getWrappedByUsernameFresh(
  username: string,
  year?: number
): Promise<WrappedRecord | null> {
  const targetYear = year ?? new Date().getFullYear();
  const supabase = createServerSupabaseClient();
  const normalized = username.trim().toLowerCase();

  const { data, error } = await supabase
    .from("wrapped")
    .select("*")
    .ilike("username", normalized)
    .eq("year", targetYear)
    .maybeSingle();

  if (error) {
    throw new Error(`Erro ao buscar Wrapped no banco: ${error.message}`);
  }

  return data as WrappedRecord | null;
}

/*
 * Busca no Supabase o Wrapped salvo para um usuário e ano específicos.
 * Usa 'use cache' com a tag 'wrapped-<usuario>' para leitura rápida sem reconsultar o banco.
 */
export async function getWrappedByUsername(
  username: string,
  year?: number
): Promise<WrappedRecord | null> {
  "use cache";
  const targetYear = year ?? new Date().getFullYear();
  const normalized = username.trim().toLowerCase();
  cacheLife("hours");
  cacheTag(`wrapped-${normalized}`);

  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from("wrapped")
    .select("*")
    .ilike("username", normalized)
    .eq("year", targetYear)
    .maybeSingle();

  if (error) {
    throw new Error(`Erro ao buscar Wrapped no banco: ${error.message}`);
  }

  return data as WrappedRecord | null;
}

/*
 * Insere ou atualiza (upsert) um Wrapped na tabela 'wrapped' usando a chave única (username, year).
 */
export async function upsertWrapped(
  metrics: WrappedMetrics
): Promise<WrappedRecord> {
  const supabase = createServerSupabaseClient();
  const normalized = metrics.username.trim().toLowerCase();

  const { data, error } = await supabase
    .from("wrapped")
    .upsert(
      {
        username: normalized,
        year: metrics.year,
        data: metrics,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "username,year" }
    )
    .select("*")
    .single();

  if (error) {
    throw new Error(`Erro ao salvar Wrapped no banco: ${error.message}`);
  }

  return data as WrappedRecord;
}

/*
 * Conta as reações ('fogo', 'palmas', 'uau') associadas a um Wrapped.
 * Compartilha a tag 'wrapped-<usuario>' para ser invalidada quando alguém reage.
 */
export async function getReactionCounts(
  wrappedId: string,
  username?: string
): Promise<ReactionCounts> {
  "use cache";
  cacheLife("minutes");
  if (username) {
    cacheTag(`wrapped-${username.trim().toLowerCase()}`, `reactions-${wrappedId}`);
  } else {
    cacheTag(`reactions-${wrappedId}`);
  }

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("reactions")
    .select("kind")
    .eq("wrapped_id", wrappedId);

  if (error) {
    throw new Error(`Erro ao buscar reações: ${error.message}`);
  }

  const counts: ReactionCounts = { fogo: 0, palmas: 0, uau: 0, total: 0 };
  for (const row of data ?? []) {
    const kind = row.kind as ReactionKind;
    if (kind in counts) {
      counts[kind] += 1;
      counts.total += 1;
    }
  }
  return counts;
}

/*
 * Registra uma nova reação na tabela 'reactions' para o Wrapped informado.
 */
export async function addReaction(
  wrappedId: string,
  kind: ReactionKind
): Promise<void> {
  const supabase = createServerSupabaseClient();
  const { error } = await supabase.from("reactions").insert({
    wrapped_id: wrappedId,
    kind,
  });

  if (error) {
    throw new Error(`Erro ao registrar reação: ${error.message}`);
  }
}

/*
 * Incrementa o contador de visualizações de forma atômica via função RPC 'increment_views'.
 */
export async function incrementWrappedViews(wrappedId: string): Promise<void> {
  const supabase = createServerSupabaseClient();
  const { error } = await supabase.rpc("increment_views", { w: wrappedId });
  if (error) {
    throw new Error(`Erro ao incrementar visualizações: ${error.message}`);
  }
}

/*
 * Retorna os Wrappeds mais vistos, ordenados por 'views' decrescente.
 * Cacheado com a tag 'ranking' e vida útil de minutos.
 */
export async function getMostViewedWrappeds(
  limit = 6
): Promise<WrappedRecord[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking");

  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("wrapped")
    .select("*")
    .order("views", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Erro ao buscar ranking de visualizações: ${error.message}`);
  }

  return (data ?? []) as WrappedRecord[];
}

/*
 * Retorna os Wrappeds com maior total de reações agregadas.
 * Cacheado com a tag 'ranking' e vida útil de minutos.
 */
export async function getMostReactedWrappeds(
  limit = 6
): Promise<Array<WrappedRecord & { reactionTotal: number }>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("ranking");

  const supabase = createServerSupabaseClient();
  const [{ data: wrappeds, error: wErr }, { data: reactions, error: rErr }] =
    await Promise.all([
      supabase.from("wrapped").select("*"),
      supabase.from("reactions").select("wrapped_id"),
    ]);

  if (wErr) throw new Error(`Erro ao buscar wrappeds: ${wErr.message}`);
  if (rErr) throw new Error(`Erro ao buscar reações: ${rErr.message}`);

  const countMap = new Map<string, number>();
  for (const r of reactions ?? []) {
    countMap.set(r.wrapped_id, (countMap.get(r.wrapped_id) ?? 0) + 1);
  }

  return ((wrappeds ?? []) as WrappedRecord[])
    .map((w) => ({
      ...w,
      reactionTotal: countMap.get(w.id) ?? 0,
    }))
    .sort((a, b) => b.reactionTotal - a.reactionTotal)
    .slice(0, limit);
}
