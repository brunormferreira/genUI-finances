'use client';

import { useSyncExternalStore } from 'react';
import { TransactionSchema, type Transaction, type TransactionInput } from './schema';
import { SEED_TRANSACTIONS } from './seed';

const STORAGE_KEY = 'genui-finance:transactions:v1';
const EMPTY: Transaction[] = [];

let state: Transaction[] | null = null;
const listeners = new Set<() => void>();

function loadFromStorage(): Transaction[] {
  if (typeof window === 'undefined') return EMPTY;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;

    const valid: Transaction[] = [];
    for (const item of parsed) {
      const result = TransactionSchema.safeParse(item);
      if (result.success) valid.push(result.data);
    }
    return valid;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): Transaction[] {
  if (state === null) state = loadFromStorage();
  return state;
}

function getServerSnapshot(): Transaction[] {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function persist(next: Transaction[]): void {
  state = next;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // localStorage indisponível (modo privado/cota cheia): mantém em memória.
    }
  }

  for (const listener of listeners) listener();
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useTransactions(): Transaction[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function addTransaction(input: TransactionInput): Transaction {
  const transaction: Transaction = { ...input, id: createId() };
  persist([...getSnapshot(), transaction]);
  return transaction;
}

export function addTransactions(inputs: TransactionInput[]): number {
  if (inputs.length === 0) return 0;
  const created = inputs.map((input) => ({ ...input, id: createId() }));
  persist([...getSnapshot(), ...created]);
  return created.length;
}

export function removeTransaction(id: string): void {
  persist(getSnapshot().filter((transaction) => transaction.id !== id));
}

export function clearTransactions(): void {
  persist([]);
}

/** Retorna a referência atual do store sem disparar re-render. */
export function getTransactionsSnapshot(): Transaction[] {
  return getSnapshot();
}

/**
 * Substitui as transações atuais por uma cópia de outra lista.
 * Usado para desfazer ações destrutivas (ex.: carregar exemplo, limpar).
 */
export function replaceTransactions(transactions: Transaction[]): void {
  persist([...transactions]);
}

/** Substitui os dados atuais pelo conjunto de demonstração. */
export function loadSeedTransactions(): number {
  const seed = SEED_TRANSACTIONS.map((transaction) => ({
    ...transaction,
    id: createId(),
  }));
  persist(seed);
  return seed.length;
}
