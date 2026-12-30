import { z } from 'zod';

export const TRANSACTION_TYPES = ['income', 'expense'] as const;
export const TRANSACTION_ACCOUNTS = ['corrente', 'investimentos'] as const;

export const TransactionSchema = z.object({
  id: z.string().min(1),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato AAAA-MM-DD'),
  description: z.string().trim().min(1).max(80),
  category: z.string().trim().min(1).max(40),
  amount: z.number().finite().positive(),
  type: z.enum(TRANSACTION_TYPES),
  account: z.enum(TRANSACTION_ACCOUNTS),
});

export const TransactionInputSchema = TransactionSchema.omit({ id: true });

export type TransactionType = (typeof TRANSACTION_TYPES)[number];
export type TransactionAccount = (typeof TRANSACTION_ACCOUNTS)[number];
export type Transaction = z.infer<typeof TransactionSchema>;
export type TransactionInput = z.infer<typeof TransactionInputSchema>;

/**
 * Resumo enviado à Groq junto com o prompt: mostra apenas metadados
 * (categorias, contas com dados, contagem e intervalo de datas).
 * Valores, descrições e datas individuais nunca saem do navegador.
 */
export const DataContextSchema = z.object({
  totalTransacoes: z.number().int().min(0).max(100_000),
  categorias: z.array(z.string().trim().min(1).max(40)).max(30),
  contasComDados: z.array(z.enum(TRANSACTION_ACCOUNTS)).max(2),
  periodo: z
    .object({
      de: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      ate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    })
    .nullable(),
});

export type DataContext = z.infer<typeof DataContextSchema>;

export const EMPTY_DATA_CONTEXT: DataContext = {
  totalTransacoes: 0,
  categorias: [],
  contasComDados: [],
  periodo: null,
};
