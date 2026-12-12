/*
 * Rodapé institucional exibido em todas as páginas via layout raiz.
 */
export function Footer() {
  return (
    <footer className="border-t border-[#00ABE4]/15 bg-white/80 py-6 text-slate-600">
      <div className="mx-auto grid max-w-4xl gap-4 px-6 text-xs sm:grid-cols-3">
        <div>
          <p className="font-semibold text-slate-800">Instituição</p>
          <p className="mt-1">
            Instituto Federal do Piauí (IFPI) — Campus Teresina Central
          </p>
          <p>Tecnologia em Análise e Desenvolvimento de Sistemas (TADS)</p>
        </div>

        <div>
          <p className="font-semibold text-slate-800">Disciplina</p>
          <p className="mt-1">Programação para internet II</p>
          <p className="mt-1">Prof.: Rogerio da Silva</p>

        </div>

        <div>
          <p className="font-semibold text-slate-800">Aluno</p>
          <p className="mt-1">João Carlos B. dos Santos</p>
        </div>
      </div>
    </footer>
  );
}
