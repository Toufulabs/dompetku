import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { usePeriods } from '@/hooks/use-periods';
import { useActivePeriod, useMonthlySummary, useTotalSummary } from '@/hooks/use-summary';
import { summaryService } from '@/services/summary.service';
import { useSelectedPeriodStore } from '@/stores/selected-period-store';
import { makePeriod } from '../test-utils/fixtures';
import { createQueryWrapper } from '../test-utils/query-wrapper';

jest.mock('@/hooks/use-periods', () => ({ usePeriods: jest.fn() }));
jest.mock('@/services/summary.service', () => ({ summaryService: { get: jest.fn() } }));

const mockPeriods = usePeriods as unknown as jest.Mock<(...args: any[]) => any>;
const getSummary = jest.mocked(summaryService.get);

const period1 = makePeriod();
const period2 = makePeriod({ id: 'period-2', name: 'Periode 2', sortOrder: 2 });
const summary = {
  periodId: 'period-1',
  periodName: 'Periode 1',
  totalIncome: 100000,
  totalExpenses: 50000,
  remainingBalance: 50000,
  expensesByCategory: [],
  transactionCount: 3,
};

describe('useActivePeriod', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useSelectedPeriodStore.setState({ periodId: null });
  });

  it('memilih periode pertama dan menyimpannya', async () => {
    const refetch = jest.fn();
    mockPeriods.mockReturnValue({
      data: [period1, period2],
      isLoading: false,
      isError: false,
      refetch,
    });

    const { result } = await renderHook(() => useActivePeriod());
    expect(result.current.activePeriod).toEqual(period1);
    expect(result.current.periods).toHaveLength(2);
    expect(useSelectedPeriodStore.getState().periodId).toBe('period-1');
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isError).toBe(false);

    await act(async () => result.current.setPeriodId('period-2'));
    expect(useSelectedPeriodStore.getState().periodId).toBe('period-2');

    result.current.refetch();
    expect(refetch).toHaveBeenCalled();
  });

  it('mengembalikan null bila belum ada periode', async () => {
    mockPeriods.mockReturnValue({ data: undefined, isLoading: true, isError: false, refetch: jest.fn() });
    const { result } = await renderHook(() => useActivePeriod());
    expect(result.current.periods).toEqual([]);
    expect(result.current.activePeriod).toBeNull();
    expect(result.current.isLoading).toBe(true);
  });
});

describe('useMonthlySummary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('mengambil ringkasan periode dari backend', async () => {
    getSummary.mockResolvedValue(summary as never);
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useMonthlySummary('period-1'), { wrapper });

    await waitFor(() => expect(result.current.summary).toEqual(summary));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isError).toBe(false);
    expect(getSummary).toHaveBeenCalledWith('period-1');

    result.current.refetch();
    expect(getSummary).toHaveBeenCalledTimes(2);
  });

  it('memakai summary kosong saat data belum ada', async () => {
    getSummary.mockReturnValue(new Promise(() => undefined) as never);
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useMonthlySummary('period-1'), { wrapper });
    expect(result.current.isLoading).toBe(true);
    expect(result.current.summary).toMatchObject({
      periodId: 'period-1',
      totalIncome: 0,
      totalExpenses: 0,
      remainingBalance: 0,
      expensesByCategory: [],
      transactionCount: 0,
    });
  });

  it('meneruskan status error', async () => {
    getSummary.mockRejectedValue(new Error('gagal'));
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useMonthlySummary(null), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(getSummary).toHaveBeenCalledWith(null);
  });
});

describe('useTotalSummary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('mengambil total semua periode dari backend', async () => {
    getSummary.mockResolvedValue({ ...summary, periodId: null, periodName: 'Semua Periode' } as never);
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useTotalSummary(), { wrapper });
    await waitFor(() => expect(result.current.summary).toMatchObject({
      periodId: null,
      periodName: 'Semua Periode',
      totalIncome: 100000,
    }));
    expect(getSummary).toHaveBeenCalledWith(null);
    result.current.refetch();
  });
});
