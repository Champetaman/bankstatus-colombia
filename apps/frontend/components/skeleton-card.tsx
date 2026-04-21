export function SkeletonCard() {
  return (
    <div className="surface animate-pulse p-5">
      <div className="mb-4 h-4 w-28 rounded bg-slate-300/30 dark:bg-slate-500/25" />
      <div className="mb-3 h-7 w-44 rounded bg-slate-300/40 dark:bg-slate-500/35" />
      <div className="h-4 w-20 rounded bg-slate-300/30 dark:bg-slate-500/25" />
    </div>
  );
}
