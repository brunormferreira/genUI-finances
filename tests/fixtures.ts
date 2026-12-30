import type { Transaction } from '@/lib/finance/schema';

/**
 * Conjunto pequeno e determinístico com 3 meses (jan–mar/2026):
 * - Março: receitas 5.200, despesas 1.500 (líquido 3.700)
 * - Fevereiro: receitas 4.000, despesas 800 (líquido 3.200)
 * - Janeiro: receitas 0, despesas 1.500
 */
export const FIXTURE_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    date: '2026-03-05',
    description: 'Salário',
    category: 'Salário',
    amount: 5000,
    type: 'income',
    account: 'corrente',
  },
  {
    id: '2',
    date: '2026-03-10',
    description: 'Mercado',
    category: 'Alimentação',
    amount: 1000,
    type: 'expense',
    account: 'corrente',
  },
  {
    id: '3',
    date: '2026-03-12',
    description: 'Restaurante',
    category: 'alimentação',
    amount: 500,
    type: 'expense',
    account: 'corrente',
  },
  {
    id: '4',
    date: '2026-03-15',
    description: 'CDB',
    category: 'Investimentos',
    amount: 200,
    type: 'income',
    account: 'investimentos',
  },
  {
    id: '5',
    date: '2026-02-10',
    description: 'Mercado',
    category: 'Alimentação',
    amount: 800,
    type: 'expense',
    account: 'corrente',
  },
  {
    id: '6',
    date: '2026-02-05',
    description: 'Salário',
    category: 'Salário',
    amount: 4000,
    type: 'income',
    account: 'corrente',
  },
  {
    id: '7',
    date: '2026-01-10',
    description: 'Aluguel',
    category: 'Moradia',
    amount: 1500,
    type: 'expense',
    account: 'corrente',
  },
];
