"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

/*
 * Formulário simples para navegar para a rota de comparação /vs/[a]/[b].
 */
export function CompareForm() {
  const router = useRouter();
  const [userA, setUserA] = useState("");
  const [userB, setUserB] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const a = userA.trim().replace(/^@/, "");
    const b = userB.trim().replace(/^@/, "");
    if (!a || !b) return;
    router.push(`/vs/${encodeURIComponent(a)}/${encodeURIComponent(b)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
      <input
        type="text"
        value={userA}
        onChange={(e) => setUserA(e.target.value)}
        placeholder="Usuário A (ex: octocat)"
        required
        className="flex-1 rounded-full border border-slate-200 bg-[#E9F1FA]/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00ABE4] focus:bg-white focus:outline-none"
      />
      <span className="self-center text-xs font-bold uppercase text-[#00ABE4]">
        vs
      </span>
      <input
        type="text"
        value={userB}
        onChange={(e) => setUserB(e.target.value)}
        placeholder="Usuário B (ex: torvalds)"
        required
        className="flex-1 rounded-full border border-slate-200 bg-[#E9F1FA]/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#00ABE4] focus:bg-white focus:outline-none"
      />
      <button
        type="submit"
        className="rounded-full bg-[#00ABE4] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
      >
        Comparar
      </button>
    </form>
  );
}
