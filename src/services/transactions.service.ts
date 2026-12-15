import { toApiError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import { parseDateOnly, toDateOnly } from '@/lib/utils/format';
import type { Transaction, TransactionFilter, TransactionInput, TransactionRow } from '@/types';

const TABLE = 'transactions';

const toNumber = (value: number | string | null): number => {
  if (typeof value === 'number') return Math.round(value);
  if (typeof value === 'string') return Math.round(Number.parseFloat(value) || 0);
  return 0;
};

const toTransaction = (row: TransactionRow): Transaction => ({
  id: row.id,
  userId: row.user_id,
  periodId: row.period_id,
  categoryId: row.category_id,
  type: row.type,
  description: row.description ?? '',
  amount: toNumber(row.amount),
  transactionDate: parseDateOnly(row.transaction_date),
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

const buildInsertPayload = (userId: string, input: TransactionInput) => ({
  user_id: userId,
  period_id: input.periodId,
  category_id: input.categoryId,
  type: input.type,
  description: input.description.trim(),
  amount: input.amount,
  transaction_date: toDateOnly(input.transactionDate),
});

const list = async (filter: TransactionFilter): Promise<Transaction[]> => {
  let query = supabase.from(TABLE).select('*');

  if (filter.periodId) query = query.eq('period_id', filter.periodId);
  if (filter.categoryId) query = query.eq('category_id', filter.categoryId);
  if (filter.type) query = query.eq('type', filter.type);

  const search = filter.search?.trim();
  if (search) query = query.ilike('description', `%${search}%`);

  const ascending = filter.ascending ?? false;
  const { data, error } = await query
    .order('transaction_date', { ascending })
    .order('created_at', { ascending });

  if (error) throw toApiError(error);
  return ((data ?? []) as TransactionRow[]).map(toTransaction);
};

const getById = async (id: string): Promise<Transaction> => {
  const { data, error } = await supabase.from(TABLE).select('*').eq('id', id).limit(1);
  if (error) throw toApiError(error);
  const rows = (data ?? []) as TransactionRow[];
  if (rows.length === 0) {
    throw toApiError({ message: 'Transaksi tidak ditemukan.', status: 404, code: '404' });
  }
  return toTransaction(rows[0]);
};

const create = async (userId: string, input: TransactionInput): Promise<Transaction> => {
  const { data, error } = await supabase
    .from(TABLE)
    .insert(buildInsertPayload(userId, input))
    .select()
    .single();

  if (error) throw toApiError(error);
  return toTransaction(data as TransactionRow);
};

const update = async (id: string, input: TransactionInput): Promise<Transaction> => {
  const { data, error } = await supabase
    .from(TABLE)
    .update({
      period_id: input.periodId,
      category_id: input.categoryId,
      type: input.type,
      description: input.description.trim(),
      amount: input.amount,
      transaction_date: toDateOnly(input.transactionDate),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw toApiError(error);
  return toTransaction(data as TransactionRow);
};

const remove = async (id: string): Promise<void> => {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw toApiError(error);
};

export const transactionsService = {
  list,
  getById,
  create,
  update,
  remove,
};
