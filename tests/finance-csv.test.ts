import { describe, expect, it } from 'vitest';
import { CSV_TEMPLATE, parseTransactionsCsv } from '@/lib/finance/csv';
import { normalizeText, parseAmount, parseDate } from '@/lib/finance/parse';

describe('parseAmount', () => {
  it.each([
    ['1.234,56', 1234.56],
    ['1234,56', 1234.56],
    ['1,234.56', 1234.56],
    ['340,00', 340],
    ['R$ 8500,00', 8500],
    ['120.5', 120.5],
    ['10', 10],
  ])('converte %s em %s', (raw, expected) => {
    expect(parseAmount(raw)).toBe(expected);
  });

  it.each(['', '0', '-10', 'abc', '1,2,3'])(
    'retorna null para valor inválido: %s',
    (raw) => {
      expect(parseAmount(raw)).toBeNull();
    },
  );
});

describe('parseDate', () => {
  it('aceita AAAA-MM-DD e DD/MM/AAAA', () => {
    expect(parseDate('2026-12-28')).toBe('2026-12-28');
    expect(parseDate('28/12/2026')).toBe('2026-12-28');
    expect(parseDate(' 5/1/2026 ')).toBe('2026-01-05');
  });

  it.each(['31/02/2026', '2026-13-01', '2026-04-31', '28-12-2026', ''])(
    'rejeita data inválida: %s',
    (raw) => {
      expect(parseDate(raw)).toBeNull();
    },
  );
});

describe('normalizeText', () => {
  it('remove acentos, espaços nas pontas e caixa alta', () => {
    expect(normalizeText('  Alimentação ')).toBe('alimentacao');
    expect(normalizeText('SAÚDE')).toBe('saude');
  });
});

describe('parseTransactionsCsv', () => {
  it('interpreta o modelo CSV (pt-BR, com BOM e ponto e vírgula)', () => {
    const result = parseTransactionsCsv(CSV_TEMPLATE);
    expect(result.errors).toEqual([]);
    expect(result.transactions).toEqual([
      {
        date: '2026-12-28',
        description: 'Supermercado Zaffari',
        category: 'Alimentação',
        amount: 340,
        type: 'expense',
        account: 'corrente',
      },
      {
        date: '2026-12-05',
        description: 'Salário',
        category: 'Salário',
        amount: 8500,
        type: 'income',
        account: 'corrente',
      },
    ]);
  });

  it('aceita cabeçalho em inglês, vírgula como delimitador e aspas', () => {
    const csv = [
      'date,description,category,amount,type,account',
      '2026-01-05,"Mercado, centro",Alimentação,"1,234.56",expense,corrente',
      '2026-01-06,Salário,,5000,income,',
    ].join('\n');

    const result = parseTransactionsCsv(csv);
    expect(result.errors).toEqual([]);
    expect(result.transactions).toEqual([
      {
        date: '2026-01-05',
        description: 'Mercado, centro',
        category: 'Alimentação',
        amount: 1234.56,
        type: 'expense',
        account: 'corrente',
      },
      {
        date: '2026-01-06',
        description: 'Salário',
        category: 'Outros',
        amount: 5000,
        type: 'income',
        account: 'corrente',
      },
    ]);
  });

  it('aceita aspas escapadas em arquivo com ponto e vírgula', () => {
    const csv = [
      'data;descricao;categoria;valor;tipo;conta',
      '2026-01-07;"Café ""Central""";Alimentação;25,50;despesa;corrente',
    ].join('\n');

    const result = parseTransactionsCsv(csv);
    expect(result.errors).toEqual([]);
    expect(result.transactions[0]).toMatchObject({
      description: 'Café "Central"',
      amount: 25.5,
    });
  });

  it('mantém linhas válidas e reporta cada linha inválida com o número correto', () => {
    const csv = [
      'data;descricao;categoria;valor;tipo;conta',
      '31/02/2026;X;Y;10;despesa;corrente',
      '2026-02-01;;Y;10;despesa;corrente',
      '2026-02-01;X;Y;0;despesa;corrente',
      '2026-02-01;X;Y;10;transferencia;corrente',
      '2026-02-01;X;Y;10;despesa;cripto',
      '2026-02-01;Válida;Y;10;receita;investimentos',
    ].join('\n');

    const result = parseTransactionsCsv(csv);
    expect(result.errors.map((error) => error.line)).toEqual([2, 3, 4, 5, 6]);
    expect(result.transactions).toEqual([
      {
        date: '2026-02-01',
        description: 'Válida',
        category: 'Y',
        amount: 10,
        type: 'income',
        account: 'investimentos',
      },
    ]);
  });

  it('retorna erro para arquivo vazio', () => {
    const result = parseTransactionsCsv('  \n\n');
    expect(result.transactions).toEqual([]);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]?.message).toContain('vazio');
  });

  it('retorna erro para cabeçalho sem colunas obrigatórias', () => {
    const result = parseTransactionsCsv('data;descricao\n2026-01-01;Teste');
    expect(result.transactions).toEqual([]);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]?.line).toBe(1);
    expect(result.errors[0]?.message).toContain('Cabeçalho inválido');
  });
});
