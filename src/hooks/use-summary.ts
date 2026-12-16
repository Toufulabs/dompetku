import { useEffect, useMemo } from 'react';
import { useCategories } from '@/hooks/use-categories';
import { usePeriods } from '@/hooks/use-periods';
import { useTransactions } from '@/hooks/use-transactions';
import { calculateMonthlySummary } from '@/lib/finance/summary';
import { useSelectedPeriodStore } from '@/stores/selected-period-store';
import type { MonthlySummary } from '@/types';

export const useActivePeriod = () => {
  const periodsQuery = usePeriods();
  const periodId = useSelectedPeriodStore((state) => state.periodId);
  const setPeriodId = useSelectedPeriodStore((state) => state.setPeriodId);

  const periods = periodsQuery.data ?? [];
  const activePeriod = periods.find((period) => period.id === periodId) ?? periods[0] ?? null;

  useEffect(() => {
    if (activePeriod && activePeriod.id !== periodId) {
      setPeriodId(activePeriod.id);
    }
  }, [activePeriod, periodId, setPeriodId]);

  return {
    periods,
    activePeriod,
    setPeriodId,
    isLoading: periodsQuery.isLoading,
    isError: periodsQuery.isError,
    refetch: periodsQuery.refetch,
  };
};

export const useTotalSummary = (): MonthlySummaryResult => {
  const transactionsQuery = useTransactions({});
  const categoriesQuery = useCategories();

  const transactions = useMemo(() => transactionsQuery.data ?? [], [transactionsQuery.data]);
  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);

  const summary = useMemo(
    () =>
      calculateMonthlySummary({
        periodId: null,
        periodName: 'Semua Periode',
        transactions,
        categories,
      }),
    [transactions, categories],
  );

  return {
    summary,
    isLoading: transactionsQuery.isLoading,
    isError: transactionsQuery.isError,
    refetch: () => {
      void transactionsQuery.refetch();
    },
  };
};

interface MonthlySummaryResult {
  summary: MonthlySummary;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export const useMonthlySummary = (periodId: string | null): MonthlySummaryResult => {
  const transactionsQuery = useTransactions({ periodId }, { enabled: Boolean(periodId) });
  const categoriesQuery = useCategories();
  const periodsQuery = usePeriods();

  const transactions = useMemo(() => transactionsQuery.data ?? [], [transactionsQuery.data]);
  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);
  const periodName = periodsQuery.data?.find((period) => period.id === periodId)?.name ?? null;

  const summary = useMemo(
    () =>
      calculateMonthlySummary({
        periodId,
        periodName,
        transactions,
        categories,
      }),
    [periodId, periodName, transactions, categories],
  );

  return {
    summary,
    isLoading: transactionsQuery.isLoading,
    isError: transactionsQuery.isError,
    refetch: () => {
      void transactionsQuery.refetch();
    },
  };
};
