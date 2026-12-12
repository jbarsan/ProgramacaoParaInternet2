import { Suspense } from "react";
import { ShareCard } from "@/components/ShareCard";

/*
 * Conteúdo do modal interceptado de compartilhamento.
 */
async function CompartilharModalContent({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  return <ShareCard usuario={usuario} isModal />;
}

/*
 * Intercepting route (.)compartilhar dentro do slot @modal.
 * Intercepta navegações client-side para /[usuario]/compartilhar e exibe um modal.
 */
export default function CompartilharModal({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
            Carregando...
          </div>
        }
      >
        <CompartilharModalContent params={params} />
      </Suspense>
    </div>
  );
}
