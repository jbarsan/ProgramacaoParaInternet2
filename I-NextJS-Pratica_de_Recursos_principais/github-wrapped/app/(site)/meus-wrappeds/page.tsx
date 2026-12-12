import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoutButton } from "@/components/AuthControls";
import { createServerSupabaseClient } from "@/lib/supabase";

/*
 * Conteúdo protegido da área "Meus Wrappeds".
 * Valida o cookie 'sb-access-token' no Supabase e lista os Wrappeds do usuário autenticado.
 */
async function MeusWrappedsContent() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sb-access-token")?.value;

  if (!token) {
    redirect("/?auth=required");
  }

  const supabase = createServerSupabaseClient();
  const { data: authData, error } = await supabase.auth.getUser(token);

  if (error || !authData.user) {
    redirect("/?auth=required");
  }

  const ghUsername =
    (authData.user.user_metadata?.user_name as string | undefined) ||
    (authData.user.user_metadata?.preferred_username as string | undefined) ||
    "";

  const { data: wrappeds } = await supabase
    .from("wrapped")
    .select("*")
    .ilike("username", ghUsername.toLowerCase())
    .order("year", { ascending: false });

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-6 py-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#00ABE4]">
            Área autenticada
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Meus Wrappeds (@{ghUsername})
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#00ABE4] shadow-xs"
          >
            Home
          </Link>
          <LogoutButton />
        </div>
      </div>

      <section className="rounded-3xl bg-white p-8 shadow-sm">
        {!wrappeds || wrappeds.length === 0 ? (
          <div className="text-center">
            <p className="text-slate-600">
              Você ainda não gerou seu Wrapped para @{ghUsername}.
            </p>
            {ghUsername && (
              <Link
                href={`/${ghUsername}`}
                className="mt-4 inline-block rounded-full bg-[#00ABE4] px-6 py-2.5 text-sm font-semibold text-white"
              >
                Gerar meu Wrapped agora
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {wrappeds.map((item) => (
              <Link
                key={item.id}
                href={`/${item.username}`}
                className="flex items-center justify-between rounded-2xl bg-[#E9F1FA]/60 p-4 transition hover:bg-[#E9F1FA]"
              >
                <div className="flex items-center gap-3">
                  <Image
                    src={item.data.avatarUrl}
                    alt={item.data.name}
                    width={44}
                    height={44}
                    className="rounded-full ring-2 ring-white"
                  />
                  <div>
                    <p className="font-bold text-slate-900">
                      Wrapped {item.year}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.data.numbers.publicRepos} repos ·{" "}
                      {item.data.numbers.totalStars} estrelas
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#00ABE4]">
                  {item.views} views
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/*
 * Rota protegida /meus-wrappeds (protegida pelo proxy.ts na borda e validada no servidor).
 */
export default function MeusWrappedsPage() {
  return (
    <main className="min-h-screen bg-[#E9F1FA] text-slate-900">
      <Suspense
        fallback={
          <div className="py-20 text-center text-sm text-slate-500">
            Carregando seus Wrappeds...
          </div>
        }
      >
        <MeusWrappedsContent />
      </Suspense>
    </main>
  );
}
