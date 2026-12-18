import { apiClient } from '@/lib/api/client';
import { parseDateOnly, toDateOnly } from '@/lib/utils/format';
import type { Transaction, TransactionFilter, TransactionInput, TransactionPage, TransactionType } from '@/types';

interface TransactionResponse {
  id: string;
  userId: string;
  periodId: string;
  categoryId: string | null;
  type: TransactionType;
  description: string;
  amount: number;
  transactionDate: string;
  createdAt: string;
  updatedAt: string;
}

interface TransactionListResponse {
  items: TransactionResponse[];
  nextOffset: number | null;
  hasMore: boolean;
}

export interface TransactionPageRequest {
  limit?: number;
  offset?: number;
}

export const TRANSACTIONS_PAGE_SIZE = 10;

export const toTransaction = (row: TransactionResponse): Transaction => ({
  id: row.id,
  userId: row.userId,
  periodId: row.periodId,
  categoryId: row.categoryId,
  type: row.type,
  description: row.description ?? '',
  amount: Math.round(row.amount),
  transactionDate: parseDateOnly(row.transactionDate),
  createdAt: new Date(row.createdAt),
  updatedAt: new Date(row.updatedAt),
});

const buildPayload = (input: TransactionInput) => ({
  periodId: input.periodId,
  categoryId: input.categoryId,
  type: input.type,
  description: input.description.trim(),
  amount: input.amount,
  transactionDate: toDateOnly(input.transactionDate),
});

const list = async (
  filter: TransactionFilter,
  page: TransactionPageRequest = {},
): Promise<TransactionPage> => {
  const limit = page.limit ?? TRANSACTIONS_PAGE_SIZE;
  const offset = page.offset ?? 0;
  const data = await apiClient.get<TransactionListResponse>('/api/v1/transactions', {
    params: {
      periodId: filter.periodId,
      categoryId: filter.categoryId,
      type: filter.type,
      search: filter.search?.trim() || undefined,
      ascending: filter.ascending ? 'true' : undefined,
      limit,
      offset,
    },
  });
  return {
    items: (data.items ?? []).map(toTransaction),
    nextOffset: data.nextOffset ?? null,
    hasMore: Boolean(data.hasMore),
  };
};

const getById = async (id: string): Promise<Transaction> => {
  const data = await apiClient.get<TransactionResponse>(`/api/v1/transactions/${id}`);
  return toTransaction(data);
};

const create = async (input: TransactionInput): Promise<Transaction> => {
  const data = await apiClient.post<TransactionResponse>('/api/v1/transactions', buildPayload(input));
  return toTransaction(data);
};

const update = async (id: string, input: TransactionInput): Promise<Transaction> => {
  const data = await apiClient.patch<TransactionResponse>(
    `/api/v1/transactions/${id}`,
    buildPayload(input),
  );
  return toTransaction(data);
};

const remove = async (id: string): Promise<void> => {
  await apiClient.delete<void>(`/api/v1/transactions/${id}`);
};

export const transactionsService = {
  list,
  getById,
  create,
  update,
  remove,
};
