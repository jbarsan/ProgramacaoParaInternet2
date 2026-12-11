import { createClient } from "@supabase/supabase-js";

/*
 * Cria um cliente do Supabase para uso exclusivo no servidor.
 * Não utiliza cookies/headers para permanecer compatível com funções 'use cache'.
 */
export function createServerSupabaseClient() {
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "Variáveis SUPABASE_URL e SUPABASE_SECRET_KEY são obrigatórias no servidor."
    );
  }

  // persistSession e autoRefreshToken ficam desativados porque não há sessão de usuário aqui
  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
