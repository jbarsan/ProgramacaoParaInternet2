import { Suspense, type ReactNode } from "react";
import { StoryShell } from "@/components/StoryShell";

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
