import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-zinc-950/75 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="GenUI Finances — início"
          className="rounded-lg outline-none transition focus-visible:ring-2 focus-visible:ring-emerald-500/60"
        >
          <Logo />
        </Link>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-white/5 bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-400 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
            Dados locais
          </span>
          <span className="hidden items-center rounded-full border border-white/5 bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-400 md:inline-flex">
            Groq · gpt-oss-120b
          </span>
        </div>
      </div>
    </header>
  );
}
