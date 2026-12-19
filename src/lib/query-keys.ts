import type { TransactionFilter } from '@/types';

const transactionFilterKey = (filter: TransactionFilter) =>
  [
    filter.periodId ?? null,
    filter.categoryId ?? null,
    filter.type ?? null,
    filter.search?.trim() ?? '',
    filter.ascending ?? false,
  ] as const;

export const queryKeys = {
  appRelease: {
    latest: ['app-release', 'latest'] as const,
  },
  categories: {
    all: ['categories'] as const,
    list: (userId: string | null) => ['categories', 'list', userId] as const,
  },
  currencies: {
    list: ['currencies', 'list'] as const,
  },
  periods: {
    all: ['periods'] as const,
    list: (userId: string | null) => ['periods', 'list', userId] as const,
  },
  summary: {
    all: ['summary'] as const,
    detail: (periodId: string | null) => ['summary', periodId] as const,
  },
  transactions: {
    all: ['transactions'] as const,
    list: (filter: TransactionFilter) =>
      ['transactions', 'list', ...transactionFilterKey(filter)] as const,
    infinite: (filter: TransactionFilter) =>
      ['transactions', 'infinite', ...transactionFilterKey(filter)] as const,
    detail: (id: string) => ['transactions', 'detail', id] as const,
  },
} as const;
