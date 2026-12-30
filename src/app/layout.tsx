import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { AppHeader } from '@/components/AppHeader';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'GenUI Finances — Suas finanças, do seu jeito',
  description:
    'App de finanças pessoais com IA generativa: cadastre ou importe suas transações, descreva a visualização que quer ver e a IA monta a tela usando um catálogo fechado de componentes — sem gerar código.',
  applicationName: 'GenUI Finances',
  keywords: [
    'finanças pessoais',
    'generative ui',
    'genui',
    'groq',
    'next.js',
    'structured outputs',
    'react',
  ],
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'GenUI Finances',
    title: 'GenUI Finances — Suas finanças, do seu jeito',
    description:
      'Descreva a visualização que você quer ver. A IA monta a tela com os seus dados — sem gerar código.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GenUI Finances — Suas finanças, do seu jeito',
    description:
      'Descreva a visualização que você quer ver. A IA monta a tela com os seus dados — sem gerar código.',
  },
};

export const viewport: Viewport = {
  themeColor: '#09090b',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="relative min-h-screen bg-zinc-950 text-zinc-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-50">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -top-40 left-1/2 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />
          <div className="absolute bottom-0 right-0 h-[360px] w-[360px] rounded-full bg-teal-500/5 blur-[100px]" />
        </div>

        <div className="flex min-h-screen flex-col">
          <AppHeader />
          <div className="flex-1">{children}</div>
          <footer className="border-t border-white/5">
            <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-[11px] text-zinc-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <span>GenUI Finances · protótipo local-first</span>
              <span>Next.js · Groq Structured Outputs · Zod</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
