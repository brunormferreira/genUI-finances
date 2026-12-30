import type { ReactNode } from 'react';

type CardProps = {
  title: string;
  meta?: ReactNode;
  children: ReactNode;
};

export function Card({ title, meta, children }: CardProps) {
  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-4 shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset] backdrop-blur-sm"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
          {title}
        </h3>
        {meta ? <span className="text-[11px] text-zinc-500">{meta}</span> : null}
      </div>
      <div className="mt-2">{children}</div>
    </section>
  );
}

export function CardEmpty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-zinc-400">{children}</p>;
}
