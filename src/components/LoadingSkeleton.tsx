export function LoadingSkeleton() {
  return (
    <div
      className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5"
      aria-hidden="true"
    >
      <div className="flex items-center gap-2.5">
        <div className="h-6 w-6 animate-pulse rounded-lg bg-zinc-800" />
        <div className="h-3.5 w-1/2 animate-pulse rounded bg-zinc-800" />
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="h-32 animate-pulse rounded-xl border border-zinc-800/70 bg-zinc-900" />
        <div className="h-32 animate-pulse rounded-xl border border-zinc-800/70 bg-zinc-900" />
      </div>
    </div>
  );
}
