import { normalizeText, parseAmount, parseDate } from './parse';
import {
  TransactionInputSchema,
  type TransactionAccount,
  type TransactionInput,
  type TransactionType,
} from './schema';

export type CsvParseError = {
  line: number;
  message: string;
};

export type CsvParseResult = {
  transactions: TransactionInput[];
  errors: CsvParseError[];
};

const TEMPLATE_ROWS = [
  'data;descricao;categoria;valor;tipo;conta',
  '28/12/2026;Supermercado Zaffari;Alimentação;340,00;despesa;corrente',
  '05/12/2026;Salário;Salário;8500,00;receita;corrente',
];

/** Inclui BOM para o Excel reconhecer acentos corretamente. */
export const CSV_TEMPLATE = `\uFEFF${TEMPLATE_ROWS.join('\r\n')}\r\n`;

type RowField =
  | 'date'
  | 'description'
  | 'category'
  | 'amount'
  | 'type'
  | 'account';

const FIELD_ALIASES: Record<string, RowField> = {
  data: 'date',
  date: 'date',
  descricao: 'description',
  description: 'description',
  categoria: 'category',
  category: 'category',
  valor: 'amount',
  amount: 'amount',
  tipo: 'type',
  type: 'type',
  conta: 'account',
  account: 'account',
};

const REQUIRED_FIELDS: RowField[] = ['date', 'description', 'amount', 'type'];

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]!;

    if (inQuotes) {
      if (char === '"') {
        if (line[index + 1] === '"') {
          current += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === delimiter) {
      cells.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  cells.push(current);
  return cells.map((cell) => cell.trim());
}

function parseType(raw: string): TransactionType | null {
  const value = normalizeText(raw);
  if (['receita', 'income', 'entrada', 'credito'].includes(value)) return 'income';
  if (['despesa', 'expense', 'saida', 'debito', 'gasto'].includes(value)) return 'expense';
  return null;
}

function parseAccount(raw: string): TransactionAccount | null {
  const value = normalizeText(raw);
  if (!value || value === 'corrente' || value === 'conta corrente') return 'corrente';
  if (value === 'investimentos' || value === 'investimento') return 'investimentos';
  return null;
}

export function parseTransactionsCsv(csvText: string): CsvParseResult {
  const transactions: TransactionInput[] = [];
  const errors: CsvParseError[] = [];

  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line, index) => ({ line, lineNumber: index + 1 }))
    .filter(({ line }) => line.trim().length > 0);

  if (lines.length === 0) {
    return {
      transactions,
      errors: [{ line: 1, message: 'Arquivo CSV vazio.' }],
    };
  }

  const headerEntry = lines[0]!;
  const headerLine = headerEntry.line;
  const delimiter = headerLine.includes(';') ? ';' : ',';
  const headerCells = splitCsvLine(headerLine, delimiter);

  const columnIndexes = new Map<RowField, number>();
  headerCells.forEach((cell, index) => {
    const field = FIELD_ALIASES[normalizeText(cell)];
    if (field && !columnIndexes.has(field)) columnIndexes.set(field, index);
  });

  const missingRequired = REQUIRED_FIELDS.filter((field) => !columnIndexes.has(field));

  if (missingRequired.length > 0) {
    return {
      transactions,
      errors: [
        {
          line: headerEntry.lineNumber,
          message:
            'Cabeçalho inválido. Use as colunas: data;descricao;categoria;valor;tipo;conta.',
        },
      ],
    };
  }

  for (const { line, lineNumber } of lines.slice(1)) {
    const cells = splitCsvLine(line, delimiter);
    const get = (field: RowField): string => {
      const index = columnIndexes.get(field);
      return index === undefined ? '' : (cells[index] ?? '');
    };

    const rawDate = get('date');
    const rawDescription = get('description');
    const rawCategory = get('category');
    const rawAmount = get('amount');
    const rawType = get('type');
    const rawAccount = get('account');

    const date = parseDate(rawDate);
    if (!date) {
      errors.push({
        line: lineNumber,
        message: `Data inválida "${rawDate}" (use AAAA-MM-DD ou DD/MM/AAAA).`,
      });
      continue;
    }

    if (!rawDescription.trim()) {
      errors.push({ line: lineNumber, message: 'Descrição obrigatória.' });
      continue;
    }

    const amount = parseAmount(rawAmount);
    if (amount === null) {
      errors.push({
        line: lineNumber,
        message: `Valor inválido "${rawAmount}" (use um número positivo, ex.: 340,00).`,
      });
      continue;
    }

    const type = parseType(rawType);
    if (!type) {
      errors.push({
        line: lineNumber,
        message: `Tipo inválido "${rawType}" (use receita ou despesa).`,
      });
      continue;
    }

    const account = parseAccount(rawAccount);
    if (!account) {
      errors.push({
        line: lineNumber,
        message: `Conta inválida "${rawAccount}" (use corrente ou investimentos).`,
      });
      continue;
    }

    const candidate = {
      date,
      description: rawDescription,
      category: rawCategory.trim() || 'Outros',
      amount,
      type,
      account,
    };

    const validated = TransactionInputSchema.safeParse(candidate);

    if (!validated.success) {
      const message = validated.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ');
      errors.push({ line: lineNumber, message });
      continue;
    }

    transactions.push(validated.data);
  }

  return { transactions, errors };
}
