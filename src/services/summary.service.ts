import { apiClient } from '@/lib/api/client';
import type { MonthlySummary } from '@/types';

interface SummaryResponse {
  periodId: string | null;
  periodName: string;
  totalIncome: number;
  totalExpenses: number;
  remainingBalance: number;
  expensesByCategory: MonthlySummary['expensesByCategory'];
  transactionCount: number;
}

const get = async (periodId: string | null): Promise<MonthlySummary> => {
  const data = await apiClient.get<SummaryResponse>('/api/v1/summary', {
    params: periodId ? { periodId } : undefined,
  });
  return {
    periodId: data.periodId,
    periodName: data.periodName,
    totalIncome: data.totalIncome,
    totalExpenses: data.totalExpenses,
    remainingBalance: data.remainingBalance,
    expensesByCategory: data.expensesByCategory ?? [],
    transactionCount: data.transactionCount,
  };
};

export const summaryService = {
  get,
};
