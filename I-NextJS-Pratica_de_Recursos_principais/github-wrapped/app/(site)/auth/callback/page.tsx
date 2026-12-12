"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase-browser";

/*
 * Página de retorno do OAuth do GitHub via Supabase Auth (/auth/callback).
 * Troca o código PKCE (ou lê a sessão), registra o cookie no servidor e redireciona para /meus-wrappeds.
 */
export default function AuthCallbackPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function finishAuth() {
      try {
        const supabase = createBrowserSupabaseClient();
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.access_token) {
          throw new Error("Não foi possível obter a sessão do GitHub.");
        }

        const res = await fetch("/api/auth/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ access_token: session.access_token }),
        });

        if (!res.ok) {
          throw new Error("Falha ao validar sessão no servidor.");
        }

        router.replace("/meus-wrappeds");
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Erro ao autenticar com GitHub."
        );
      }
    }

    finishAuth();
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#E9F1FA] px-6 text-slate-900">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
        {errorMsg ? (
          <>
            <h1 className="text-xl font-bold text-red-600">
              Erro na autenticação
            </h1>
            <p className="mt-2 text-sm text-slate-600">{errorMsg}</p>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold text-[#00ABE4]">
              Conectando com o GitHub...
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Finalizando sua sessão com segurança.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
