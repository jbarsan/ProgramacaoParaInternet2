"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

/*
 * Card reutilizável de compartilhamento (usado tanto no modal interceptado
 * quanto na página completa /[usuario]/compartilhar).
 * No modo modal, o botão fechar usa router.back() para retornar exatamente à tela anterior.
 */
export function ShareCard({
  usuario,
  isModal = false,
}: {
  usuario: string;
  isModal?: boolean;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const sharePath = `/${usuario}`;
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${sharePath}`
      : sharePath;
  const shareText = `Confira o GitHub Wrapped de @${usuario}!`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${shareText} ${shareUrl}`
  )}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(shareUrl)}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl
  )}`;

  // Copia o link público do Wrapped para a área de transferência
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#E9F1FA] px-3 py-1 text-xs font-semibold text-[#00ABE4]">
          {isModal ? "Compartilhar Wrapped" : "Página completa"}
        </span>

        {isModal ? (
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Fechar modal"
            className="rounded-full px-3 py-1 text-sm font-medium text-slate-500 transition hover:bg-[#E9F1FA] hover:text-slate-900"
          >
            ✕
          </button>
        ) : (
          <Link
            href={`/${usuario}`}
            aria-label="Voltar para capa"
            className="rounded-full px-3 py-1 text-sm font-medium text-slate-500 transition hover:bg-[#E9F1FA] hover:text-slate-900"
          >
            ✕
          </Link>
        )}
      </div>

      <h2 className="mt-4 text-2xl font-bold text-slate-900">
        Compartilhar @{usuario}
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Envie sua retrospectiva nas redes sociais ou copie o link público.
      </p>

      <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-[#E9F1FA] p-3">
        <span className="truncate font-mono text-xs text-slate-700">
          {sharePath}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 rounded-full bg-[#00ABE4] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
        >
          {copied ? "Copiado!" : "Copiar link"}
        </button>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#00ABE4] hover:bg-[#E9F1FA]"
        >
          WhatsApp
        </a>
        <a
          href={xUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#00ABE4] hover:bg-[#E9F1FA]"
        >
          X / Twitter
        </a>
        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#00ABE4] hover:bg-[#E9F1FA]"
        >
          LinkedIn
        </a>
      </div>

      {isModal ? (
        <button
          type="button"
          onClick={() => router.back()}
          className="mt-6 w-full rounded-full border border-slate-200 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-[#E9F1FA]"
        >
          Fechar
        </button>
      ) : (
        <Link
          href={`/${usuario}`}
          className="mt-6 block w-full rounded-full bg-[#00ABE4] py-2.5 text-center text-sm font-semibold text-white transition hover:opacity-90"
        >
          Voltar para a capa
        </Link>
      )}
    </div>
  );
}
