"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

/*
 * Formulário da Home (Client Component) para digitar o usuário do GitHub.
 * Valida o formato básico e navega para a capa /[usuario].
 */
export function GenerateForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Trata o envio do formulário no cliente e redireciona para /[usuario]
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = username.trim().replace(/^@/, "");
    if (!cleaned || !/^[a-zA-Z0-9-]+$/.test(cleaned)) {
      setError("Digite um usuário válido do GitHub (letras, números ou hífen).");
      return;
    }
    setError(null);
    router.push(`/${encodeURIComponent(cleaned)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Ex: octocat, torvalds, vercel"
          aria-label="Usuário do GitHub"
          className="flex-1 rounded-full border border-slate-200 bg-[#E9F1FA]/50 px-5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00ABE4] focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-full bg-[#00ABE4] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Gerar Wrapped
        </button>
      </div>
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
    </form>
  );
}
