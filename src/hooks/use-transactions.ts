import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage } from '@/lib/errors';
import { queryKeys } from '@/lib/query-keys';
import { TRANSACTIONS_PAGE_SIZE, transactionsService } from '@/services/transactions.service';
import { showToast } from '@/stores/toast-store';
import type { TransactionFilter, TransactionInput } from '@/types';

interface TransactionQueryOptions {
  enabled?: boolean;
}

export const useTransactions = (
  filter: TransactionFilter = {},
  options: TransactionQueryOptions = {},
) =>
  useQuery({
    queryKey: queryKeys.transactions.list(filter),
    queryFn: () => transactionsService.list(filter, { limit: TRANSACTIONS_PAGE_SIZE, offset: 0 }),
    select: (page) => page.items,
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });

export const useInfiniteTransactions = (
  filter: TransactionFilter = {},
  options: TransactionQueryOptions = {},
) =>
  useInfiniteQuery({
    queryKey: queryKeys.transactions.infinite(filter),
    queryFn: ({ pageParam }) =>
      transactionsService.list(filter, { limit: TRANSACTIONS_PAGE_SIZE, offset: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore && lastPage.nextOffset !== null ? lastPage.nextOffset : undefined,
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });

export const useTransaction = (id: string | null) =>
  useQuery({
    queryKey: queryKeys.transactions.detail(id ?? ''),
    queryFn: () => transactionsService.getById(id as string),
    enabled: Boolean(id),
  });

const useInvalidateTransactions = () => {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.summary.all }),
    ]);
  };
};

export const useCreateTransaction = () => {
  const invalidate = useInvalidateTransactions();

  return useMutation({
    mutationFn: (input: TransactionInput) =>
      transactionsService.create(input),
    onSuccess: async () => {
      await invalidate();
      showToast('Transaksi tersimpan.', 'success');
    },
    onError: (error: unknown) => showToast(`Gagal menyimpan: ${errorMessage(error)}`, 'error'),
  });
};

export const useUpdateTransaction = () => {
  const invalidate = useInvalidateTransactions();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TransactionInput }) =>
      transactionsService.update(id, input),
    onSuccess: async () => {
      await invalidate();
      showToast('Perubahan transaksi tersimpan.', 'success');
    },
    onError: (error: unknown) => showToast(`Gagal menyimpan: ${errorMessage(error)}`, 'error'),
  });
};

export const useDeleteTransaction = () => {
  const invalidate = useInvalidateTransactions();

  return useMutation({
    mutationFn: (id: string) => transactionsService.remove(id),
    onSuccess: async () => {
      await invalidate();
      showToast('Transaksi dihapus.', 'success');
    },
    onError: (error: unknown) => showToast(errorMessage(error), 'error'),
  });
};
