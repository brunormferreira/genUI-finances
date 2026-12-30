import { describe, expect, it } from 'vitest';
import { isSeedData, SEED_TRANSACTIONS } from '@/lib/finance/seed';

describe('isSeedData', () => {
  it('reconhece os dados de exemplo com ids diferentes', () => {
    const withNewIds = SEED_TRANSACTIONS.map((transaction, index) => ({
      ...transaction,
      id: `tx-${index}`,
    }));
    expect(isSeedData(withNewIds)).toBe(true);
  });

  it('ignora a ordem das transações', () => {
    expect(isSeedData([...SEED_TRANSACTIONS].reverse())).toBe(true);
  });

  it('não considera um conjunto vazio como exemplo', () => {
    expect(isSeedData([])).toBe(false);
  });

  it('detecta alteração de conteúdo', () => {
    const modified = SEED_TRANSACTIONS.map((transaction, index) =>
      index === 0 ? { ...transaction, amount: transaction.amount + 1 } : transaction,
    );
    expect(isSeedData(modified)).toBe(false);
  });

  it('detecta transação extra ou faltando', () => {
    expect(isSeedData(SEED_TRANSACTIONS.slice(0, -1))).toBe(false);
    expect(
      isSeedData([
        ...SEED_TRANSACTIONS,
        { ...SEED_TRANSACTIONS[0]!, id: 'extra' },
      ]),
    ).toBe(false);
  });
});
