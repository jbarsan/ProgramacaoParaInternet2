/*
 * Skeleton automático exibido dentro do StoryShell durante a transição
 * ou carregamento assíncrono de uma tela da retrospectiva.
 */
export default function TelaLoading() {
  return (
    <div className="flex animate-pulse flex-col justify-between gap-7">
      <div>
        <div className="h-3 w-28 rounded-full bg-[#E9F1FA]" />
        <div className="mt-3 h-7 w-48 rounded-xl bg-[#E9F1FA]" />
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="h-20 rounded-2xl bg-[#E9F1FA]" />
          <div className="h-20 rounded-2xl bg-[#E9F1FA]" />
          <div className="h-20 rounded-2xl bg-[#E9F1FA]" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="h-9 w-24 rounded-full bg-[#E9F1FA]" />
        <div className="h-9 w-28 rounded-full bg-[#00ABE4]/25" />
      </div>
    </div>
  );
}
