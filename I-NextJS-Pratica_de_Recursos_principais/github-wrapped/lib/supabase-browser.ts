import { createClient } from "@supabase/supabase-js";

/*
 * Cria um cliente do Supabase para uso no navegador (apenas autenticação OAuth).
 * Usa somente a chave pública (NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).
 */
export function createBrowserSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY são obrigatórias."
    );
  }

  return createClient(url, publishableKey);
}
