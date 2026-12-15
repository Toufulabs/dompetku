import type { TransactionFilter } from '@/types';

/**
 * Semua query key dikumpulkan di sini supaya invalidasi cache konsisten
 * dan tidak ada key yang "nyasar" di dalam komponen.
 */
export const queryKeys = {
  categories: {
    all: ['categories'] as const,
    list: (userId: string | null) => ['categories', 'list', userId] as const,
  },
  periods: {
    all: ['periods'] as const,
    list: (userId: string | null) => ['periods', 'list', userId] as const,
  },
  transactions: {
    all: ['transactions'] as const,
    list: (filter: TransactionFilter) =>
      [
        'transactions',
        'list',
        filter.periodId ?? null,
        filter.categoryId ?? null,
        filter.type ?? null,
        filter.search?.trim() ?? '',
        filter.ascending ?? false,
      ] as const,
    detail: (id: string) => ['transactions', 'detail', id] as const,
  },
} as const;
