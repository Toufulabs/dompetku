import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { useCategories } from '@/hooks/use-categories';
import { usePeriods } from '@/hooks/use-periods';
import { useActivePeriod, useMonthlySummary, useTotalSummary } from '@/hooks/use-summary';
import { useTransactions } from '@/hooks/use-transactions';
import { useSelectedPeriodStore } from '@/stores/selected-period-store';
import { makeCategory, makePeriod, makeTransaction } from '../test-utils/fixtures';

jest.mock('@/hooks/use-categories', () => ({ useCategories: jest.fn() }));
jest.mock('@/hooks/use-periods', () => ({ usePeriods: jest.fn() }));
jest.mock('@/hooks/use-transactions', () => ({ useTransactions: jest.fn() }));

const mockCategories = useCategories as unknown as jest.Mock<(...args: any[]) => any>;
const mockPeriods = usePeriods as unknown as jest.Mock<(...args: any[]) => any>;
const mockTransactions = useTransactions as unknown as jest.Mock<(...args: any[]) => any>;

const period1 = makePeriod();
const period2 = makePeriod({ id: 'period-2', name: 'Periode 2', sortOrder: 2 });
const category = makeCategory();
const transactions = [
  makeTransaction({ id: 't1', type: 'income', amount: 100000, categoryId: null }),
  makeTransaction({ id: 't2', type: 'expense', amount: 40000, categoryId: 'cat-1' }),
  makeTransaction({ id: 't3', type: 'expense', amount: 10000, categoryId: null }),
];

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

  it('menghitung ringkasan dari transaksi periode', async () => {
    const refetch = jest.fn();
    mockTransactions.mockReturnValue({ data: transactions, isLoading: false, isError: false, refetch });
    mockCategories.mockReturnValue({ data: [category], isLoading: false });
    mockPeriods.mockReturnValue({ data: [period1, period2], isLoading: false });

    const { result } = await renderHook(() => useMonthlySummary('period-1'));
    expect(mockTransactions).toHaveBeenCalledWith({ periodId: 'period-1' }, { enabled: true });
    expect(result.current.summary).toMatchObject({
      periodId: 'period-1',
      periodName: 'Periode 1',
      totalIncome: 100000,
      totalExpenses: 50000,
      remainingBalance: 50000,
      transactionCount: 3,
    });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isError).toBe(false);

    result.current.refetch();
    expect(refetch).toHaveBeenCalled();
  });

  it('menangani data kosong dan loading', async () => {
    mockTransactions.mockReturnValue({ data: undefined, isLoading: true, isError: true, refetch: jest.fn() });
    mockCategories.mockReturnValue({ data: undefined, isLoading: true });
    mockPeriods.mockReturnValue({ data: undefined, isLoading: true });
    const { result } = await renderHook(() => useMonthlySummary(null));
    expect(mockTransactions).toHaveBeenCalledWith({ periodId: null }, { enabled: false });
    expect(result.current.summary.totalIncome).toBe(0);
    expect(result.current.summary.periodName).toBeNull();
    expect(result.current.isLoading).toBe(true);
    expect(result.current.isError).toBe(true);
  });
});

describe('useTotalSummary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('menghitung total semua periode', async () => {
    const refetch = jest.fn();
    mockTransactions.mockReturnValue({ data: transactions, isLoading: false, isError: false, refetch });
    mockCategories.mockReturnValue({ data: [category], isLoading: false });

    const { result } = await renderHook(() => useTotalSummary());
    expect(mockTransactions).toHaveBeenCalledWith({});
    expect(result.current.summary).toMatchObject({
      periodId: null,
      periodName: 'Semua Periode',
      totalIncome: 100000,
      totalExpenses: 50000,
      remainingBalance: 50000,
    });
    expect(result.current.isLoading).toBe(false);
    result.current.refetch();
    expect(refetch).toHaveBeenCalled();
  });

  it('meneruskan status error', async () => {
    mockTransactions.mockReturnValue({ data: [], isLoading: false, isError: true, refetch: jest.fn() });
    mockCategories.mockReturnValue({ data: [], isLoading: false });
    const { result } = await renderHook(() => useTotalSummary());
    expect(result.current.isError).toBe(true);
    expect(result.current.summary.remainingBalance).toBe(0);
  });

describe('useTotalSummary data undefined', () => {
  it('memakai array kosong dan refetch berjalan', async () => {
    const refetch = jest.fn();
    mockTransactions.mockReturnValue({ data: undefined, isLoading: true, isError: false, refetch });
    mockCategories.mockReturnValue({ data: undefined, isLoading: true });
    const { result } = await renderHook(() => useTotalSummary());
    expect(result.current.summary.totalIncome).toBe(0);
    expect(result.current.isLoading).toBe(true);
    result.current.refetch();
    expect(refetch).toHaveBeenCalled();
  });
});
});
