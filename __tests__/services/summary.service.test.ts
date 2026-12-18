import { describe, expect, it, jest } from '@jest/globals';
import { apiClient } from '@/lib/api/client';
import { summaryService } from '@/services/summary.service';

jest.mock('@/lib/api/client', () => ({
  apiClient: { get: jest.fn() },
}));

const getMock = jest.mocked(apiClient.get);

const response = {
  periodId: 'p1',
  periodName: 'Periode 1',
  totalIncome: 100000,
  totalExpenses: 40000,
  remainingBalance: 60000,
  expensesByCategory: [{ categoryId: 'c1', categoryName: 'Makan', categoryColor: '#f00', amount: 40000 }],
  transactionCount: 2,
};

describe('summaryService', () => {
  it('mengambil summary dengan periodId', async () => {
    getMock.mockResolvedValue(response as never);
    await expect(summaryService.get('p1')).resolves.toEqual(response);
    expect(getMock).toHaveBeenCalledWith('/api/v1/summary', { params: { periodId: 'p1' } });
  });

  it('mengambil summary semua periode dan fallback items', async () => {
    getMock.mockResolvedValue({ ...response, periodId: null, expensesByCategory: null } as never);
    const result = await summaryService.get(null);
    expect(result.periodId).toBeNull();
    expect(result.expensesByCategory).toEqual([]);
    expect(getMock).toHaveBeenCalledWith('/api/v1/summary', { params: undefined });
  });
});
