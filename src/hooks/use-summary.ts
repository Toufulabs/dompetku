import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { usePeriods } from '@/hooks/use-periods';
import { queryKeys } from '@/lib/query-keys';
import { summaryService } from '@/services/summary.service';
import { useSelectedPeriodStore } from '@/stores/selected-period-store';
import type { MonthlySummary } from '@/types';

const EMPTY_SUMMARY: MonthlySummary = {
  periodId: null,
  periodName: null,
  totalIncome: 0,
  totalExpenses: 0,
  remainingBalance: 0,
  expensesByCategory: [],
  transactionCount: 0,
};

interface MonthlySummaryResult {
  summary: MonthlySummary;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

export const useActivePeriod = () => {
  const periodsQuery = usePeriods();
  const periodId = useSelectedPeriodStore((state) => state.periodId);
  const setPeriodId = useSelectedPeriodStore((state) => state.setPeriodId);

  const periods = useMemo(() => periodsQuery.data ?? [], [periodsQuery.data]);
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

const useSummaryQuery = (periodId: string | null): MonthlySummaryResult => {
  const summaryQuery = useQuery({
    queryKey: queryKeys.summary.detail(periodId),
    queryFn: () => summaryService.get(periodId),
    enabled: periodId === null || Boolean(periodId),
  });

  return {
    summary: summaryQuery.data ?? { ...EMPTY_SUMMARY, periodId },
    isLoading: summaryQuery.isLoading,
    isError: summaryQuery.isError,
    refetch: () => {
      void summaryQuery.refetch();
    },
  };
};

export const useTotalSummary = (): MonthlySummaryResult => useSummaryQuery(null);

export const useMonthlySummary = (periodId: string | null): MonthlySummaryResult =>
  useSummaryQuery(periodId);
