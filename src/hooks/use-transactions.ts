import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage } from '@/lib/errors';
import { queryKeys } from '@/lib/query-keys';
import { transactionsService } from '@/services/transactions.service';
import { useAuthStore } from '@/stores/auth-store';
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
    queryFn: () => transactionsService.list(filter),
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
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.transactions.all });
};

export const useCreateTransaction = () => {
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const invalidate = useInvalidateTransactions();

  return useMutation({
    mutationFn: (input: TransactionInput) =>
      transactionsService.create(userId as string, input),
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
