import { LayoutIcon, SparklesIcon, WalletIcon } from '@/components/ui/Icons';

const STEPS = [
  {
    icon: WalletIcon,
    title: '1 · Conecte seus dados',
    text: 'Cadastre uma transação, importe um CSV ou carregue os dados de exemplo.',
  },
  {
    icon: SparklesIcon,
    title: '2 · Descreva a tela',
    text: 'Peça saldo, gastos por categoria, fluxo de caixa, evolução ou insights.',
  },
  {
    icon: LayoutIcon,
    title: '3 · A IA monta a tela',
    text: 'Só componentes aprovados, sem código gerado — e os valores ficam no seu navegador.',
  },
] as const;

export function ResultEmptyState() {
  return (
    <section
      aria-label="Como funciona"
      className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-5"
    >
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
        <LayoutIcon className="h-4 w-4" />
        Sua tela aparece aqui
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="rounded-xl border border-white/5 bg-zinc-950/50 p-3.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <Icon className="h-4 w-4" />
            </span>
            <h2 className="mt-3 text-xs font-semibold text-zinc-200">{title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
