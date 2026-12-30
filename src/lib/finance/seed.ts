import type { Transaction } from './schema';

/**
 * Dados de demonstração (6 meses) para testar a GenUI sem precisar cadastrar
 * tudo. O usuário pode carregar isso pelo botão "Carregar dados de exemplo".
 */
export const SEED_TRANSACTIONS: Transaction[] = [
  // Dezembro/2026
  { id: 'seed-1', date: '2026-12-28', description: 'Supermercado Zaffari', category: 'Alimentação', amount: 340, type: 'expense', account: 'corrente' },
  { id: 'seed-2', date: '2026-12-27', description: 'Posto Ipiranga', category: 'Transporte', amount: 180, type: 'expense', account: 'corrente' },
  { id: 'seed-3', date: '2026-12-26', description: 'Farmácia São João', category: 'Saúde', amount: 95, type: 'expense', account: 'corrente' },
  { id: 'seed-4', date: '2026-12-24', description: 'Cinema Cinemark', category: 'Lazer', amount: 75, type: 'expense', account: 'corrente' },
  { id: 'seed-5', date: '2026-12-20', description: 'Aluguel do apartamento', category: 'Moradia', amount: 1900, type: 'expense', account: 'corrente' },
  { id: 'seed-6', date: '2026-12-15', description: 'Conta de luz — CEEE', category: 'Contas', amount: 215, type: 'expense', account: 'corrente' },
  { id: 'seed-7', date: '2026-12-10', description: 'Rendimentos CDB', category: 'Investimentos', amount: 320.5, type: 'income', account: 'investimentos' },
  { id: 'seed-8', date: '2026-12-05', description: 'Salário', category: 'Salário', amount: 8500, type: 'income', account: 'corrente' },

  // Novembro/2026
  { id: 'seed-9', date: '2026-11-22', description: 'Supermercado Zaffari', category: 'Alimentação', amount: 610, type: 'expense', account: 'corrente' },
  { id: 'seed-10', date: '2026-11-20', description: 'Aluguel do apartamento', category: 'Moradia', amount: 1900, type: 'expense', account: 'corrente' },
  { id: 'seed-11', date: '2026-11-15', description: 'Restaurante Madero', category: 'Alimentação', amount: 142, type: 'expense', account: 'corrente' },
  { id: 'seed-12', date: '2026-11-10', description: 'Rendimentos CDB', category: 'Investimentos', amount: 298.4, type: 'income', account: 'investimentos' },
  { id: 'seed-13', date: '2026-11-08', description: 'Streaming e internet', category: 'Contas', amount: 135, type: 'expense', account: 'corrente' },
  { id: 'seed-14', date: '2026-11-05', description: 'Salário', category: 'Salário', amount: 8500, type: 'income', account: 'corrente' },

  // Outubro/2026
  { id: 'seed-15', date: '2026-10-21', description: 'Supermercado Zaffari', category: 'Alimentação', amount: 540, type: 'expense', account: 'corrente' },
  { id: 'seed-16', date: '2026-10-20', description: 'Aluguel do apartamento', category: 'Moradia', amount: 1900, type: 'expense', account: 'corrente' },
  { id: 'seed-17', date: '2026-10-12', description: 'Uber para o aeroporto', category: 'Transporte', amount: 210, type: 'expense', account: 'corrente' },
  { id: 'seed-18', date: '2026-10-05', description: 'Cinema Cinemark', category: 'Lazer', amount: 120, type: 'expense', account: 'corrente' },
  { id: 'seed-19', date: '2026-10-10', description: 'Rendimentos CDB', category: 'Investimentos', amount: 280.2, type: 'income', account: 'investimentos' },
  { id: 'seed-20', date: '2026-10-05', description: 'Salário', category: 'Salário', amount: 8500, type: 'income', account: 'corrente' },

  // Setembro/2026
  { id: 'seed-21', date: '2026-09-22', description: 'Supermercado Zaffari', category: 'Alimentação', amount: 505, type: 'expense', account: 'corrente' },
  { id: 'seed-22', date: '2026-09-20', description: 'Aluguel do apartamento', category: 'Moradia', amount: 1900, type: 'expense', account: 'corrente' },
  { id: 'seed-23', date: '2026-09-14', description: 'Academia Smart Fit', category: 'Saúde', amount: 119.9, type: 'expense', account: 'corrente' },
  { id: 'seed-24', date: '2026-09-10', description: 'Rendimentos CDB', category: 'Investimentos', amount: 265, type: 'income', account: 'investimentos' },
  { id: 'seed-25', date: '2026-09-05', description: 'Salário', category: 'Salário', amount: 8500, type: 'income', account: 'corrente' },

  // Agosto/2026
  { id: 'seed-26', date: '2026-08-22', description: 'Supermercado Zaffari', category: 'Alimentação', amount: 480, type: 'expense', account: 'corrente' },
  { id: 'seed-27', date: '2026-08-20', description: 'Aluguel do apartamento', category: 'Moradia', amount: 1900, type: 'expense', account: 'corrente' },
  { id: 'seed-28', date: '2026-08-09', description: 'Show — ingressos', category: 'Lazer', amount: 260, type: 'expense', account: 'corrente' },
  { id: 'seed-29', date: '2026-08-10', description: 'Rendimentos CDB', category: 'Investimentos', amount: 250.3, type: 'income', account: 'investimentos' },
  { id: 'seed-30', date: '2026-08-05', description: 'Salário', category: 'Salário', amount: 8500, type: 'income', account: 'corrente' },

  // Julho/2026
  { id: 'seed-31', date: '2026-07-22', description: 'Supermercado Zaffari', category: 'Alimentação', amount: 530, type: 'expense', account: 'corrente' },
  { id: 'seed-32', date: '2026-07-20', description: 'Aluguel do apartamento', category: 'Moradia', amount: 1900, type: 'expense', account: 'corrente' },
  { id: 'seed-33', date: '2026-07-10', description: 'Rendimentos CDB', category: 'Investimentos', amount: 240.1, type: 'income', account: 'investimentos' },
  { id: 'seed-34', date: '2026-07-05', description: 'Salário', category: 'Salário', amount: 8500, type: 'income', account: 'corrente' },
];

/** Campos que definem o conteúdo de uma transação, ignorando o id. */
function contentKey(transaction: Transaction): string {
  return [
    transaction.date,
    transaction.description,
    transaction.category,
    transaction.amount,
    transaction.type,
    transaction.account,
  ].join('\u0000');
}

/**
 * Verifica se um conjunto de transações tem exatamente o mesmo conteúdo dos
 * dados de exemplo (ignorando ids). Usado para não oferecer "Desfazer" quando
 * a ação não perderia nada de fato.
 */
export function isSeedData(transactions: Transaction[]): boolean {
  if (transactions.length !== SEED_TRANSACTIONS.length) return false;

  const current = transactions.map(contentKey).sort();
  const seed = SEED_TRANSACTIONS.map(contentKey).sort();

  return current.every((key, index) => key === seed[index]);
}
