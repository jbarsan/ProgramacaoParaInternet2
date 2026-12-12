import { Suspense } from "react";
import { ShareCard } from "@/components/ShareCard";

/*
 * Conteúdo da página completa de compartilhamento (/usuario/compartilhar).
 */
async function CompartilharContent({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  return <ShareCard usuario={usuario} />;
}

/*
 * Rota completa de compartilhamento (usada em acesso direto ou reload).
 */
export default function CompartilharPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#E9F1FA] px-6 py-12 text-slate-900">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
            Carregando...
          </div>
        }
      >
        <CompartilharContent params={params} />
      </Suspense>
    </main>
  );
}
