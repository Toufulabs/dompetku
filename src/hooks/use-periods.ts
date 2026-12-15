import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { errorMessage } from '@/lib/errors';
import { queryKeys } from '@/lib/query-keys';
import { periodsService } from '@/services/periods.service';
import { useAuthStore } from '@/stores/auth-store';
import { showToast } from '@/stores/toast-store';
import type { Period, PeriodInput } from '@/types';

export const usePeriods = () => {
  const userId = useAuthStore((state) => state.user?.id ?? null);

  return useQuery({
    queryKey: queryKeys.periods.list(userId),
    queryFn: () => periodsService.list(userId as string),
    enabled: Boolean(userId),
  });
};

/** Invalidasi daftar periode setelah create/update/delete. */
const useInvalidatePeriods = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.id ?? null);
  return () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.periods.list(userId) });
};

export const useCreatePeriod = () => {
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const invalidate = useInvalidatePeriods();

  return useMutation({
    mutationFn: (input: PeriodInput) => periodsService.create(userId as string, input),
    onSuccess: async (period: Period) => {
      await invalidate();
      showToast(`Periode "${period.name}" ditambahkan.`, 'success');
    },
    onError: (error: unknown) => showToast(errorMessage(error), 'error'),
  });
};

export const useUpdatePeriod = () => {
  const invalidate = useInvalidatePeriods();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: PeriodInput }) =>
      periodsService.update(id, input),
    onSuccess: async () => {
      await invalidate();
      showToast('Periode berhasil diperbarui.', 'success');
    },
    onError: (error: unknown) => showToast(errorMessage(error), 'error'),
  });
};

export const useDeletePeriod = () => {
  const invalidate = useInvalidatePeriods();

  return useMutation({
    mutationFn: (id: string) => periodsService.remove(id),
    onSuccess: async () => {
      await invalidate();
      showToast('Periode dihapus.', 'success');
    },
    onError: (error: unknown) => showToast(errorMessage(error), 'error'),
  });
};
