"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

// Ordem fixa das 5 telas da retrospectiva
export const STORY_SCREENS = [
  "numeros",
  "linguagens",
  "destaque",
  "ritmo",
  "resumo",
] as const;

const STORY_DURATION_MS = 6000;
const TICK_MS = 100;

/*
 * Shell persistente do player de stories (Client Component).
 * Fica montado dentro do layout de /[usuario]/[tela] para que a barra de progresso
 * e o estado de pausa não desmontem ao navegar entre as telas.
 */
export function StoryShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const params = useParams<{ usuario: string; tela: string }>();
  const usuario = params?.usuario ?? "";
  const tela = params?.tela ?? "numeros";
  const currentIndex = STORY_SCREENS.indexOf(
    tela as (typeof STORY_SCREENS)[number]
  );

  const prevScreen = currentIndex > 0 ? STORY_SCREENS[currentIndex - 1] : null;
  const nextScreen =
    currentIndex >= 0 && currentIndex < STORY_SCREENS.length - 1
      ? STORY_SCREENS[currentIndex + 1]
      : null;

  const [paused, setPaused] = useState(false);
  // Guarda a qual tela pertence o contador atual, reiniciando automaticamente ao trocar de tela
  const [tickState, setTickState] = useState<{ screen: string; ms: number }>({
    screen: tela,
    ms: 0,
  });

  const elapsedMs = tickState.screen === tela ? tickState.ms : 0;
  const progressPct = nextScreen
    ? Math.min(100, (elapsedMs / STORY_DURATION_MS) * 100)
    : 100;

  // Incrementa o progresso a cada 100ms enquanto o player não estiver pausado
  useEffect(() => {
    if (paused || !nextScreen || !usuario) return;

    const timer = setInterval(() => {
      setTickState((prev) => {
        const currentMs = prev.screen === tela ? prev.ms : 0;
        const nextMs = currentMs + TICK_MS;
        return { screen: tela, ms: nextMs };
      });
    }, TICK_MS);

    return () => clearInterval(timer);
  }, [paused, nextScreen, tela, usuario]);

  // Avança automaticamente para a próxima tela usando useRouter ao completar 6s
  useEffect(() => {
    if (!paused && nextScreen && usuario && elapsedMs >= STORY_DURATION_MS) {
      router.push(`/${usuario}/${nextScreen}`);
    }
  }, [elapsedMs, nextScreen, paused, router, usuario]);

  // Atalhos de teclado: setas direita/esquerda para navegar e Espaço para pausar
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowRight" && nextScreen) {
        e.preventDefault();
        router.push(`/${usuario}/${nextScreen}`);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (prevScreen) {
          router.push(`/${usuario}/${prevScreen}`);
        } else {
          router.push(`/${usuario}`);
        }
      } else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextScreen, prevScreen, router, usuario]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#E9F1FA] px-4 py-8 text-slate-900">
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-[#00ABE4]/15">
        {/* Barra de progresso persistente no topo do player */}
        <div className="bg-gradient-to-r from-[#00ABE4] to-[#008ec0] px-5 pt-4 pb-3 text-white">
          <div className="grid grid-cols-5 gap-1.5">
            {STORY_SCREENS.map((screen, index) => {
              const isDone = currentIndex > index;
              const isCurrent = currentIndex === index;
              const width = isDone ? "100%" : isCurrent ? `${progressPct}%` : "0%";
              return (
                <Link
                  key={screen}
                  href={`/${usuario}/${screen}`}
                  aria-label={`Ir para tela ${screen}`}
                  className="h-1.5 overflow-hidden rounded-full bg-white/30"
                >
                  <div
                    className="h-full rounded-full bg-white transition-[width] duration-100 ease-linear"
                    style={{ width }}
                  />
                </Link>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="font-semibold tracking-wide">@{usuario}</span>
            <div className="flex items-center gap-2">
              {nextScreen && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="rounded-full bg-white/20 px-2.5 py-0.5 font-medium hover:bg-white/30"
                >
                  {paused ? "Continuar" : "Pausar"}
                </button>
              )}
              <span className="opacity-85">
                {currentIndex >= 0 ? currentIndex + 1 : 1} /{" "}
                {STORY_SCREENS.length}
              </span>
              <Link
                href={`/${usuario}`}
                className="rounded-full bg-white/20 px-2.5 py-0.5 font-medium hover:bg-white/30"
              >
                Capa
              </Link>
            </div>
          </div>
        </div>

        {/* Conteúdo da tela ativa injetado via children */}
        <div className="flex-1 p-7">{children}</div>
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Dica: use as setas ← / → do teclado para navegar ou Espaço para pausar.
      </p>
    </div>
  );
}
