'use client';

import { useState } from 'react';
import { parseAmount, parseDate } from '@/lib/finance/parse';
import {
  TRANSACTION_ACCOUNTS,
  TRANSACTION_TYPES,
  TransactionInputSchema,
  type TransactionAccount,
  type TransactionType,
} from '@/lib/finance/schema';
import { addTransaction } from '@/lib/finance/store';
import {
  TRANSACTION_ACCOUNT_LABELS,
  TRANSACTION_TYPE_LABELS,
} from '@/lib/format';

const inputClass =
  'w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none';
const labelClass = 'mb-1 block text-xs font-medium text-zinc-400';

export function TransactionForm({ categories }: { categories: string[] }) {
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [account, setAccount] = useState<TransactionAccount>('corrente');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const isoDate = parseDate(date);
    if (!isoDate) {
      setError('Informe uma data válida (ex.: 2026-12-30).');
      return;
    }

    const parsedAmount = parseAmount(amount);
    if (parsedAmount === null) {
      setError('Informe um valor positivo (ex.: 120,50).');
      return;
    }

    const validated = TransactionInputSchema.safeParse({
      date: isoDate,
      description,
      category: category.trim() || 'Outros',
      amount: parsedAmount,
      type,
      account,
    });

    if (!validated.success) {
      setError(validated.error.issues[0]?.message ?? 'Dados inválidos.');
      return;
    }

    addTransaction(validated.data);
    setSuccess(`Transação “${validated.data.description}” adicionada.`);
    setDate('');
    setDescription('');
    setCategory('');
    setAmount('');
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950/60 p-4"
    >
      <h3 className="text-sm font-semibold text-zinc-200">Adicionar transação</h3>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="tx-date" className={labelClass}>
            Data
          </label>
          <input
            id="tx-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="tx-description" className={labelClass}>
            Descrição
          </label>
          <input
            id="tx-description"
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={80}
            required
            placeholder="Ex.: Supermercado"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="tx-category" className={labelClass}>
            Categoria
          </label>
          <input
            id="tx-category"
            type="text"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            maxLength={40}
            list="finance-category-suggestions"
            placeholder="Ex.: Alimentação"
            className={inputClass}
          />
          <datalist id="finance-category-suggestions">
            {categories.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="tx-amount" className={labelClass}>
            Valor (R$)
          </label>
          <input
            id="tx-amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
            placeholder="Ex.: 120,50"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="tx-type" className={labelClass}>
            Tipo
          </label>
          <select
            id="tx-type"
            value={type}
            onChange={(event) => setType(event.target.value as TransactionType)}
            className={inputClass}
          >
            {TRANSACTION_TYPES.map((option) => (
              <option key={option} value={option}>
                {TRANSACTION_TYPE_LABELS[option]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tx-account" className={labelClass}>
            Conta
          </label>
          <select
            id="tx-account"
            value={account}
            onChange={(event) =>
              setAccount(event.target.value as TransactionAccount)
            }
            className={inputClass}
          >
            {TRANSACTION_ACCOUNTS.map((option) => (
              <option key={option} value={option}>
                {TRANSACTION_ACCOUNT_LABELS[option]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-white"
        >
          Adicionar transação
        </button>
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="text-sm text-emerald-400">
            {success}
          </p>
        )}
      </div>
    </form>
  );
}
