import { Suspense, type ReactNode } from "react";
import { StoryShell } from "@/components/StoryShell";

/*
 * Layout das 5 telas da retrospectiva (/[usuario]/[tela]).
 * Mantém o StoryShell montado entre as trocas de tela e envolve em <Suspense>
 * por causa do uso de useParams() no cliente com cacheComponents ativado.
 */
export default function StoryPlayerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#E9F1FA] text-sm text-slate-500">
          Carregando player...
        </div>
      }
    >
      <StoryShell>{children}</StoryShell>
    </Suspense>
  );
}
