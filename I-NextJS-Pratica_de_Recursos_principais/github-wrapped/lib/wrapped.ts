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

export async function getWrappedByUsername(
  username: string,
  year = new Date().getFullYear()
): Promise<WrappedRecord | null> {
  const supabase = createServerSupabaseClient();
  const normalized = username.trim().toLowerCase();

  const { data, error } = await supabase
    .from("wrapped")
    .select("*")
    .ilike("username", normalized)
    .eq("year", year)
    .maybeSingle();

  if (error) {
    throw new Error(`Erro ao buscar Wrapped no banco: ${error.message}`);
  }

  return data as WrappedRecord | null;
}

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

export async function getReactionCounts(
  wrappedId: string
): Promise<ReactionCounts> {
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

export async function incrementWrappedViews(wrappedId: string): Promise<void> {
  const supabase = createServerSupabaseClient();
  const { error } = await supabase.rpc("increment_views", { w: wrappedId });
  if (error) {
    throw new Error(`Erro ao incrementar visualizações: ${error.message}`);
  }
}

export async function getMostViewedWrappeds(
  limit = 6
): Promise<WrappedRecord[]> {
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

export async function getMostReactedWrappeds(
  limit = 6
): Promise<Array<WrappedRecord & { reactionTotal: number }>> {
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
