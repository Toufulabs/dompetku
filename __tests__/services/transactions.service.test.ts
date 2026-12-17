import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { supabase } from '@/lib/supabase';
import { transactionsService } from '@/services/transactions.service';
import type { TransactionRow } from '@/types';

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn() },
}));

const fromCall = jest.mocked(supabase.from) as unknown as jest.Mock<(...args: any[]) => any>;

const createQuery = (result: { data?: unknown; error?: unknown }) => {
  const query: Record<string, unknown> = {};
  const chain = ['select', 'eq', 'ilike', 'order', 'limit', 'insert', 'update', 'delete'] as const;
  for (const method of chain) {
    query[method] = jest.fn(() => query);
  }
  query.single = jest.fn(() => Promise.resolve(result));
  query.then = (
    resolve: (value: unknown) => unknown,
    reject: (reason?: unknown) => unknown,
  ) => Promise.resolve(result).then(resolve, reject);
  return query;
};

const row: TransactionRow = {
  id: 't1',
  user_id: 'u1',
  period_id: 'p1',
  category_id: 'c1',
  type: 'expense',
  description: 'Makan siang',
  amount: '1500.6',
  transaction_date: '2026-12-15',
  created_at: '2026-12-15T10:00:00Z',
  updated_at: '2026-12-15T10:00:00Z',
};

describe('transactionsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('list mengembalikan transaksi terpetakan tanpa filter', async () => {
    const query = createQuery({ data: [row], error: null });
    fromCall.mockReturnValue(query);
    const result = await transactionsService.list({});
    expect(result[0]).toMatchObject({
      id: 't1',
      userId: 'u1',
      periodId: 'p1',
      categoryId: 'c1',
      type: 'expense',
      description: 'Makan siang',
      amount: 1501,
    });
    expect(result[0].transactionDate.getDate()).toBe(15);
    expect(query.order).toHaveBeenCalledWith('transaction_date', { ascending: false });
    expect(query.order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(query.eq).not.toHaveBeenCalled();
  });

  it('list menerapkan semua filter', async () => {
    const query = createQuery({ data: [], error: null });
    fromCall.mockReturnValue(query);
    await transactionsService.list({
      periodId: 'p1',
      categoryId: 'c1',
      type: 'income',
      search: '  kopi ',
      ascending: true,
    });
    expect(query.eq).toHaveBeenCalledWith('period_id', 'p1');
    expect(query.eq).toHaveBeenCalledWith('category_id', 'c1');
    expect(query.eq).toHaveBeenCalledWith('type', 'income');
    expect(query.ilike).toHaveBeenCalledWith('description', '%kopi%');
    expect(query.order).toHaveBeenCalledWith('transaction_date', { ascending: true });
  });

  it('list mengonversi amount number/null dan description null', async () => {
    const query = createQuery({
      data: [
        { ...row, amount: 1000, description: null },
        { ...row, id: 't2', amount: null },
        { ...row, id: 't3', amount: 'abc' },
      ],
      error: null,
    });
    fromCall.mockReturnValue(query);
    const result = await transactionsService.list({});
    expect(result[0].amount).toBe(1000);
    expect(result[0].description).toBe('');
    expect(result[1].amount).toBe(0);
    expect(result[2].amount).toBe(0);
  });

  it('list melempar error', async () => {
    fromCall.mockReturnValue(createQuery({ error: { message: 'gagal list' } }));
    await expect(transactionsService.list({})).rejects.toMatchObject({ message: 'gagal list' });
  });

  it('getById mengembalikan transaksi atau error 404', async () => {
    const query = createQuery({ data: [row], error: null });
    fromCall.mockReturnValue(query);
    const result = await transactionsService.getById('t1');
    expect(result.id).toBe('t1');
    expect(query.eq).toHaveBeenCalledWith('id', 't1');
    expect(query.limit).toHaveBeenCalledWith(1);

    fromCall.mockReturnValue(createQuery({ data: [], error: null }));
    await expect(transactionsService.getById('x')).rejects.toMatchObject({
      message: 'Transaksi tidak ditemukan.',
      status: 404,
    });

    fromCall.mockReturnValue(createQuery({ error: { message: 'db error' } }));
    await expect(transactionsService.getById('x')).rejects.toMatchObject({ message: 'db error' });
  });

  it('create dan update mengirim payload yang benar', async () => {
    const createQueryMock = createQuery({ data: row, error: null });
    fromCall.mockReturnValueOnce(createQueryMock);
    const created = await transactionsService.create('u1', {
      periodId: 'p1',
      categoryId: 'c1',
      type: 'expense',
      description: '  Makan siang  ',
      amount: 1501,
      transactionDate: new Date(2026, 11, 15),
    });
    expect(created.id).toBe('t1');
    expect(createQueryMock.insert).toHaveBeenCalledWith({
      user_id: 'u1',
      period_id: 'p1',
      category_id: 'c1',
      type: 'expense',
      description: 'Makan siang',
      amount: 1501,
      transaction_date: '2026-12-15',
    });

    const updateQueryMock = createQuery({ data: row, error: null });
    fromCall.mockReturnValueOnce(updateQueryMock);
    await transactionsService.update('t1', {
      periodId: 'p1',
      categoryId: null,
      type: 'income',
      description: 'Gaji',
      amount: 500000,
      transactionDate: new Date(2026, 0, 5),
    });
    expect(updateQueryMock.update).toHaveBeenCalledWith({
      period_id: 'p1',
      category_id: null,
      type: 'income',
      description: 'Gaji',
      amount: 500000,
      transaction_date: '2026-01-05',
    });
    expect(updateQueryMock.eq).toHaveBeenCalledWith('id', 't1');
  });

  it('create, update, remove melempar error', async () => {
    fromCall.mockReturnValue(createQuery({ error: { message: 'gagal buat' } }));
    await expect(
      transactionsService.create('u1', {
        periodId: 'p1',
        categoryId: null,
        type: 'expense',
        description: 'X',
        amount: 1,
        transactionDate: new Date(2026, 0, 1),
      }),
    ).rejects.toMatchObject({ message: 'gagal buat' });

    fromCall.mockReturnValue(createQuery({ error: { message: 'gagal update' } }));
    await expect(
      transactionsService.update('t1', {
        periodId: 'p1',
        categoryId: null,
        type: 'expense',
        description: 'X',
        amount: 1,
        transactionDate: new Date(2026, 0, 1),
      }),
    ).rejects.toMatchObject({ message: 'gagal update' });

    fromCall.mockReturnValue(createQuery({ error: { message: 'gagal hapus' } }));
    await expect(transactionsService.remove('t1')).rejects.toMatchObject({
      message: 'gagal hapus',
    });

    const removeQuery = createQuery({ error: null });
    fromCall.mockReturnValue(removeQuery);
    await transactionsService.remove('t1');
    expect(removeQuery.delete).toHaveBeenCalled();
    expect(removeQuery.eq).toHaveBeenCalledWith('id', 't1');
  });

describe('transactionsService data null', () => {
  it('list dan getById menangani data null', async () => {
    fromCall.mockReturnValue(createQuery({ data: null, error: null }));
    await expect(transactionsService.list({})).resolves.toEqual([]);
    await expect(transactionsService.getById('x')).rejects.toMatchObject({ status: 404 });
  });
});
});
