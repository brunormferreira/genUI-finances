export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

/**
 * Converte valores monetários digitados em pt-BR ou formato simples:
 * "1.234,56" -> 1234.56 | "1234,56" -> 1234.56 | "1,234.56" -> 1234.56
 * Retorna null quando não é um número positivo válido.
 */
export function parseAmount(raw: string): number | null {
  let value = raw.replace(/\s/g, '').replace(/R\$/gi, '');
  if (!value) return null;

  const hasComma = value.includes(',');
  const hasDot = value.includes('.');

  if (hasComma && hasDot) {
    const lastComma = value.lastIndexOf(',');
    const lastDot = value.lastIndexOf('.');
    if (lastComma > lastDot) {
      // pt-BR: ponto como milhar e vírgula decimal ("1.234,56").
      value = value.replace(/\./g, '').replace(',', '.');
    } else {
      // en-US: vírgula como milhar e ponto decimal ("1,234.56").
      value = value.replace(/,/g, '');
    }
  } else if (hasComma) {
    value = value.replace(',', '.');
  }

  const parts = value.split('.');
  if (parts.length > 2) {
    value = `${parts.slice(0, -1).join('')}.${parts[parts.length - 1]}`;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;

  return Math.round(parsed * 100) / 100;
}

/**
 * Aceita "AAAA-MM-DD" ou "DD/MM/AAAA" e retorna sempre "AAAA-MM-DD".
 * Valida se a data existe no calendário (ex.: 31/02 é rejeitado).
 */
export function parseDate(raw: string): string | null {
  const value = raw.trim();

  let year: number;
  let month: number;
  let day: number;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const brMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);

  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else if (brMatch) {
    day = Number(brMatch[1]);
    month = Number(brMatch[2]);
    year = Number(brMatch[3]);
  } else {
    return null;
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
