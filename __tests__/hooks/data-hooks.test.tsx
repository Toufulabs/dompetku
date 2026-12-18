import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '@/hooks/use-categories';
import { useCreatePeriod, useDeletePeriod, usePeriods, useUpdatePeriod } from '@/hooks/use-periods';
import {
  useCreateTransaction,
  useDeleteTransaction,
  useInfiniteTransactions,
  useTransaction,
  useTransactions,
  useUpdateTransaction,
} from '@/hooks/use-transactions';
import { ApiError } from '@/lib/errors';
import { queryKeys } from '@/lib/query-keys';
import { categoriesService } from '@/services/categories.service';
import { periodsService } from '@/services/periods.service';
import { transactionsService } from '@/services/transactions.service';
import { useAuthStore } from '@/stores/auth-store';
import { showToast } from '@/stores/toast-store';
import {
  makeCategory,
  makePeriod,
  makeTransaction,
  makeUser,
} from '../test-utils/fixtures';
import { createQueryWrapper } from '../test-utils/query-wrapper';

jest.mock('@/services/categories.service', () => ({
  categoriesService: {
    list: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  },
}));

jest.mock('@/services/periods.service', () => ({
  periodsService: {
    list: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  },
}));

jest.mock('@/services/transactions.service', () => ({
  TRANSACTIONS_PAGE_SIZE: 10,
  transactionsService: {
    list: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  },
}));

jest.mock('@/stores/toast-store', () => ({ showToast: jest.fn() }));

const categories = categoriesService as unknown as Record<string, jest.Mock<(...args: any[]) => any>>;
const periods = periodsService as unknown as Record<string, jest.Mock<(...args: any[]) => any>>;
const transactions = transactionsService as unknown as Record<string, jest.Mock<(...args: any[]) => any>>;
const toast = showToast as unknown as jest.Mock<(...args: any[]) => any>;

const category = makeCategory();
const period = makePeriod();
const transaction = makeTransaction();
const txPage = (items = [transaction], extra: Record<string, unknown> = {}) => ({
  items,
  nextOffset: null,
  hasMore: false,
  ...extra,
});

describe('hook kategori', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({ user: makeUser(), isReady: true });
  });

  it('useCategories mengambil data dengan userId', async () => {
    categories.list.mockResolvedValue([category]);
    const { Wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useCategories(), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.data).toEqual([category]));
    expect(categories.list).toHaveBeenCalledWith();
  });

  it('useCategories nonaktif tanpa user', async () => {
    useAuthStore.setState({ user: null });
    const { Wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useCategories(), { wrapper: Wrapper });
    expect(result.current.fetchStatus).toBe('idle');
    expect(categories.list).not.toHaveBeenCalled();
  });

  it('useCreateCategory sukses, gagal, dan invalidasi', async () => {
    const { client, Wrapper } = createQueryWrapper();
    const invalidateSpy = jest.spyOn(client, 'invalidateQueries');
    categories.create.mockResolvedValue(category);
    const { result } = await renderHook(() => useCreateCategory(), { wrapper: Wrapper });
    await act(async () => {
      await result.current.mutateAsync({ name: 'Makanan', type: 'expense', color: '#F97316' });
    });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.categories.list('user-1') });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.summary.all });
    expect(toast).toHaveBeenCalledWith('Kategori "Makanan" ditambahkan.', 'success');

    categories.create.mockRejectedValue(new ApiError('Nama sudah ada.', 400));
    await act(async () => {
      await expect(
        result.current.mutateAsync({ name: 'Makanan', type: 'expense', color: '#F97316' }),
      ).rejects.toBeInstanceOf(ApiError);
    });
    expect(toast).toHaveBeenCalledWith('Nama sudah ada.', 'error');
  });

  it('useUpdateCategory dan useDeleteCategory', async () => {
    const { client, Wrapper } = createQueryWrapper();
    const invalidateSpy = jest.spyOn(client, 'invalidateQueries');
    categories.update.mockResolvedValue(category);
    categories.remove.mockResolvedValue(undefined);
    const update = await renderHook(() => useUpdateCategory(), { wrapper: Wrapper });
    await act(async () => {
      await update.result.current.mutateAsync({
        id: 'cat-1',
        input: { name: 'Baru', color: '#000000' },
      });
    });
    expect(categories.update).toHaveBeenCalledWith('cat-1', { name: 'Baru', color: '#000000' });
    expect(toast).toHaveBeenCalledWith('Kategori berhasil diperbarui.', 'success');

    categories.update.mockRejectedValue(new ApiError('gagal update', 400));
    await act(async () => {
      await expect(
        update.result.current.mutateAsync({ id: 'cat-1', input: { name: 'X', color: '#000000' } }),
      ).rejects.toBeInstanceOf(ApiError);
    });
    expect(toast).toHaveBeenCalledWith('gagal update', 'error');

    const remove = await renderHook(() => useDeleteCategory(), { wrapper: Wrapper });
    await act(async () => {
      await remove.result.current.mutateAsync('cat-1');
    });
    expect(categories.remove).toHaveBeenCalledWith('cat-1');
    expect(toast).toHaveBeenCalledWith('Kategori dihapus.', 'success');

    categories.remove.mockRejectedValue(new ApiError('gagal hapus', 400));
    await act(async () => {
      await expect(remove.result.current.mutateAsync('cat-1')).rejects.toBeInstanceOf(ApiError);
    });
    expect(toast).toHaveBeenCalledWith('gagal hapus', 'error');
    expect(invalidateSpy).toHaveBeenCalled();
  });
});

describe('hook periode', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({ user: makeUser(), isReady: true });
  });

  it('usePeriods mengambil data dan nonaktif tanpa user', async () => {
    periods.list.mockResolvedValue([period]);
    const { Wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => usePeriods(), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.data).toEqual([period]));
    expect(periods.list).toHaveBeenCalledWith();

    useAuthStore.setState({ user: null });
    const other = await renderHook(() => usePeriods(), { wrapper: Wrapper });
    expect(other.result.current.fetchStatus).toBe('idle');
  });

  it('mutasi periode sukses dan error', async () => {
    const { client, Wrapper } = createQueryWrapper();
    const invalidateSpy = jest.spyOn(client, 'invalidateQueries');
    periods.create.mockResolvedValue(period);
    periods.update.mockResolvedValue(period);
    periods.remove.mockResolvedValue(undefined);

    const create = await renderHook(() => useCreatePeriod(), { wrapper: Wrapper });
    await act(async () => {
      await create.result.current.mutateAsync({ name: 'Periode 1', sortOrder: 1 });
    });
    expect(toast).toHaveBeenCalledWith('Periode "Periode 1" ditambahkan.', 'success');
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.summary.all });

    periods.create.mockRejectedValue(new ApiError('duplikat', 400));
    await act(async () => {
      await expect(
        create.result.current.mutateAsync({ name: 'Periode 1', sortOrder: 1 }),
      ).rejects.toBeInstanceOf(ApiError);
    });
    expect(toast).toHaveBeenCalledWith('duplikat', 'error');

    const update = await renderHook(() => useUpdatePeriod(), { wrapper: Wrapper });
    await act(async () => {
      await update.result.current.mutateAsync({
        id: 'period-1',
        input: { name: 'Baru', sortOrder: 2 },
      });
    });
    expect(periods.update).toHaveBeenCalledWith('period-1', { name: 'Baru', sortOrder: 2 });
    expect(toast).toHaveBeenCalledWith('Periode berhasil diperbarui.', 'success');

    periods.update.mockRejectedValue(new ApiError('gagal update', 400));
    await act(async () => {
      await expect(
        update.result.current.mutateAsync({ id: 'period-1', input: { name: 'X', sortOrder: 1 } }),
      ).rejects.toBeInstanceOf(ApiError);
    });

    const remove = await renderHook(() => useDeletePeriod(), { wrapper: Wrapper });
    await act(async () => {
      await remove.result.current.mutateAsync('period-1');
    });
    expect(periods.remove).toHaveBeenCalledWith('period-1');
    expect(toast).toHaveBeenCalledWith('Periode dihapus.', 'success');

    periods.remove.mockRejectedValue(new ApiError('gagal hapus', 400));
    await act(async () => {
      await expect(remove.result.current.mutateAsync('period-1')).rejects.toBeInstanceOf(
        ApiError,
      );
    });
  });
});

describe('hook transaksi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('useTransactions, useTransaction', async () => {
    transactions.list.mockResolvedValue(txPage());
    transactions.getById.mockResolvedValue(transaction);
    const { Wrapper } = createQueryWrapper();

    const list = await renderHook(() => useTransactions({ periodId: 'period-1' }), { wrapper: Wrapper });
    await waitFor(() => expect(list.result.current.data).toEqual([transaction]));
    expect(transactions.list).toHaveBeenCalledWith({ periodId: 'period-1' }, { limit: 10, offset: 0 });

    const disabled = await renderHook(() => useTransaction(null), { wrapper: Wrapper });
    expect(disabled.result.current.fetchStatus).toBe('idle');

    const detail = await renderHook(() => useTransaction('tx-1'), { wrapper: Wrapper });
    await waitFor(() => expect(detail.result.current.data).toEqual(transaction));
    expect(transactions.getById).toHaveBeenCalledWith('tx-1');
  });

  it('mutasi transaksi sukses dan error', async () => {
    const { client, Wrapper } = createQueryWrapper();
    const invalidateSpy = jest.spyOn(client, 'invalidateQueries');
    transactions.create.mockResolvedValue(transaction);
    transactions.update.mockResolvedValue(transaction);
    transactions.remove.mockResolvedValue(undefined);
    const input = {
      periodId: 'period-1',
      categoryId: 'cat-1',
      type: 'expense' as const,
      description: 'Makan siang',
      amount: 25000,
      transactionDate: new Date(2026, 11, 15),
    };

    const create = await renderHook(() => useCreateTransaction(), { wrapper: Wrapper });
    await act(async () => {
      await create.result.current.mutateAsync(input);
    });
    expect(transactions.create).toHaveBeenCalledWith(input);
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.transactions.all });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: queryKeys.summary.all });
    expect(toast).toHaveBeenCalledWith('Transaksi tersimpan.', 'success');

    transactions.create.mockRejectedValue(new ApiError('gagal simpan', 400));
    await act(async () => {
      await expect(create.result.current.mutateAsync(input)).rejects.toBeInstanceOf(ApiError);
    });
    expect(toast).toHaveBeenCalledWith('Gagal menyimpan: gagal simpan', 'error');

    const update = await renderHook(() => useUpdateTransaction(), { wrapper: Wrapper });
    await act(async () => {
      await update.result.current.mutateAsync({ id: 'tx-1', input });
    });
    expect(transactions.update).toHaveBeenCalledWith('tx-1', input);
    expect(toast).toHaveBeenCalledWith('Perubahan transaksi tersimpan.', 'success');

    transactions.update.mockRejectedValue(new ApiError('gagal ubah', 400));
    await act(async () => {
      await expect(
        update.result.current.mutateAsync({ id: 'tx-1', input }),
      ).rejects.toBeInstanceOf(ApiError);
    });
    expect(toast).toHaveBeenCalledWith('Gagal menyimpan: gagal ubah', 'error');

    const remove = await renderHook(() => useDeleteTransaction(), { wrapper: Wrapper });
    await act(async () => {
      await remove.result.current.mutateAsync('tx-1');
    });
    expect(transactions.remove).toHaveBeenCalledWith('tx-1');
    expect(toast).toHaveBeenCalledWith('Transaksi dihapus.', 'success');

    transactions.remove.mockRejectedValue(new ApiError('gagal hapus', 400));
    await act(async () => {
      await expect(remove.result.current.mutateAsync('tx-1')).rejects.toBeInstanceOf(ApiError);
    });
    expect(toast).toHaveBeenCalledWith('gagal hapus', 'error');
  });

describe('hook dengan userId null dan argumen default', () => {
  it('invalidasi kategori/periode/transaksi tetap berjalan tanpa user', async () => {
    useAuthStore.setState({ user: null });
    const { Wrapper } = createQueryWrapper();
    categories.create.mockResolvedValue(category);
    categories.update.mockResolvedValue(category);
    categories.remove.mockResolvedValue(undefined);
    periods.create.mockResolvedValue(period);
    periods.update.mockResolvedValue(period);
    periods.remove.mockResolvedValue(undefined);
    transactions.create.mockResolvedValue(transaction);
    transactions.update.mockResolvedValue(transaction);
    transactions.remove.mockResolvedValue(undefined);

    const createCat = await renderHook(() => useCreateCategory(), { wrapper: Wrapper });
    await act(async () => {
      await createCat.result.current.mutateAsync({ name: 'Makanan', type: 'expense', color: '#F97316' });
    });
    const updateCat = await renderHook(() => useUpdateCategory(), { wrapper: Wrapper });
    await act(async () => {
      await updateCat.result.current.mutateAsync({ id: 'cat-1', input: { name: 'X', color: '#000' } });
    });
    const deleteCat = await renderHook(() => useDeleteCategory(), { wrapper: Wrapper });
    await act(async () => {
      await deleteCat.result.current.mutateAsync('cat-1');
    });

    const createPeriod = await renderHook(() => useCreatePeriod(), { wrapper: Wrapper });
    await act(async () => {
      await createPeriod.result.current.mutateAsync({ name: 'Periode 1', sortOrder: 1 });
    });
    const updatePeriod = await renderHook(() => useUpdatePeriod(), { wrapper: Wrapper });
    await act(async () => {
      await updatePeriod.result.current.mutateAsync({
        id: 'period-1',
        input: { name: 'X', sortOrder: 1 },
      });
    });
    const deletePeriod = await renderHook(() => useDeletePeriod(), { wrapper: Wrapper });
    await act(async () => {
      await deletePeriod.result.current.mutateAsync('period-1');
    });

    const input = {
      periodId: 'period-1',
      categoryId: 'cat-1',
      type: 'expense' as const,
      description: 'Makan',
      amount: 1000,
      transactionDate: new Date(2026, 11, 15),
    };
    const createTx = await renderHook(() => useCreateTransaction(), { wrapper: Wrapper });
    await act(async () => {
      await createTx.result.current.mutateAsync(input);
    });
    const updateTx = await renderHook(() => useUpdateTransaction(), { wrapper: Wrapper });
    await act(async () => {
      await updateTx.result.current.mutateAsync({ id: 'tx-1', input });
    });
    const deleteTx = await renderHook(() => useDeleteTransaction(), { wrapper: Wrapper });
    await act(async () => {
      await deleteTx.result.current.mutateAsync('tx-1');
    });

    expect(categories.create).toHaveBeenCalledTimes(1);
    expect(categories.update).toHaveBeenCalledTimes(1);
    expect(categories.remove).toHaveBeenCalledWith('cat-1');
    expect(periods.create).toHaveBeenCalledTimes(1);
    expect(periods.update).toHaveBeenCalledTimes(1);
    expect(periods.remove).toHaveBeenCalledWith('period-1');
    expect(transactions.create).toHaveBeenCalledTimes(1);
    expect(transactions.update).toHaveBeenCalledTimes(1);
    expect(transactions.remove).toHaveBeenCalledWith('tx-1');
  });

  it('useTransactions tanpa argumen memakai default', async () => {
    transactions.list.mockResolvedValue(txPage());
    const { Wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useTransactions(), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.data).toEqual([transaction]));
    expect(transactions.list).toHaveBeenCalledWith({}, { limit: 10, offset: 0 });

    const second = await renderHook(() => useTransactions({}, {}), { wrapper: Wrapper });
    await waitFor(() => expect(second.result.current.data).toEqual([transaction]));
  });

  it('useInfiniteTransactions memuat halaman berikutnya dengan offset', async () => {
    const secondTx = makeTransaction({ id: 'tx-2', description: 'Kopi' });
    transactions.list
      .mockResolvedValueOnce(txPage([transaction], { hasMore: true, nextOffset: 10 }))
      .mockResolvedValueOnce(txPage([secondTx], { hasMore: false, nextOffset: null }));
    const { Wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useInfiniteTransactions({ periodId: 'period-1' }), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.data?.pages[0].items).toEqual([transaction]));
    expect(result.current.hasNextPage).toBe(true);
    expect(transactions.list).toHaveBeenCalledWith({ periodId: 'period-1' }, { limit: 10, offset: 0 });

    await act(async () => {
      await result.current.fetchNextPage();
    });
    await waitFor(() => expect(result.current.data?.pages).toHaveLength(2));
    expect(transactions.list).toHaveBeenLastCalledWith(
      { periodId: 'period-1' },
      { limit: 10, offset: 10 },
    );
    expect(result.current.hasNextPage).toBe(false);

    const disabled = await renderHook(
      () => useInfiniteTransactions({}, { enabled: false }),
      { wrapper: Wrapper },
    );
    expect(disabled.result.current.fetchStatus).toBe('idle');
  });

  it('useInfiniteTransactions tanpa argumen memakai default', async () => {
    transactions.list.mockReset();
    transactions.list.mockResolvedValue(txPage([], { hasMore: true, nextOffset: null }));
    const { Wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useInfiniteTransactions(), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.data?.pages[0].items).toEqual([]));
    expect(transactions.list).toHaveBeenCalledWith({}, { limit: 10, offset: 0 });
    expect(result.current.hasNextPage).toBe(false);
  });
});
});
