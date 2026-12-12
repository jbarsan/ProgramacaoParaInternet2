import { cookies } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { GitHubLoginButton, LogoutButton } from "@/components/AuthControls";
import { Logo } from "@/components/Logo";
import { createServerSupabaseClient } from "@/lib/supabase";

/*
 * Verifica no servidor se o usuário possui sessão ativa (cookie sb-access-token)
 * e exibe o indicador de status (conectado/desconectado) com botão Sair ou Entrar.
 */
async function HeaderAuthStatus() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sb-access-token")?.value;

  let username: string | null = null;
  if (token) {
    try {
      const supabase = createServerSupabaseClient();
      const { data, error } = await supabase.auth.getUser(token);
      if (!error && data.user) {
        username =
          (data.user.user_metadata?.user_name as string | undefined) ||
          (data.user.user_metadata?.preferred_username as string | undefined) ||
          data.user.email ||
          "conectado";
      }
    } catch {
      username = null;
    }
  }

  if (username) {
    return (
      <div className="flex items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F1FA] px-3 py-1 text-xs font-semibold text-[#00ABE4]">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Conectado: @{username}
        </span>
        <LogoutButton />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
        <span className="h-2 w-2 rounded-full bg-slate-400" />
        Desconectado
      </span>
      <GitHubLoginButton />
    </div>
  );
}

/*
 * Cabeçalho global personalizado exibido em todas as páginas da aplicação.
 */
export function Header() {
  return (
    <header className="border-b border-[#00ABE4]/15 bg-white/90 backdrop-blur-xs">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <Logo size={38} />
          <div>
            <span className="block text-lg font-bold leading-tight tracking-tight text-[#00ABE4]">
              GitHub Wrapped
            </span>
            <span className="block text-xs text-slate-500">
              Seu ano no código, tela por tela
            </span>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-2.5 text-sm font-medium">
          <Link
            href="/ranking"
            className="rounded-full px-3.5 py-1.5 text-slate-700 transition hover:bg-[#E9F1FA] hover:text-[#00ABE4]"
          >
            Ranking
          </Link>
          <Link
            href="/meus-wrappeds"
            className="rounded-full px-3.5 py-1.5 text-slate-700 transition hover:bg-[#E9F1FA] hover:text-[#00ABE4]"
          >
            Meus Wrappeds
          </Link>

          <Suspense
            fallback={
              <span className="rounded-full bg-[#E9F1FA] px-3 py-1 text-xs text-slate-400">
                Verificando...
              </span>
            }
          >
            <HeaderAuthStatus />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
