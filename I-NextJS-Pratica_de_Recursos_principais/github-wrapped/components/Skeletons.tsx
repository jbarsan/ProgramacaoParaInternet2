/*
 * Skeleton reutilizável para fallbacks de <Suspense> nas listas da Home e do Ranking.
 */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex animate-pulse flex-col gap-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between rounded-2xl bg-[#E9F1FA]/60 p-3.5"
        >
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-white" />
            <div className="flex flex-col gap-1.5">
              <div className="h-3.5 w-28 rounded bg-white" />
              <div className="h-2.5 w-20 rounded bg-white/80" />
            </div>
          </div>
          <div className="h-5 w-14 rounded-full bg-white" />
        </div>
      ))}
    </div>
  );
}
