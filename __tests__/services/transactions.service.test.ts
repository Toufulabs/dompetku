import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { apiClient } from '@/lib/api/client';
import { toTransaction, transactionsService } from '@/services/transactions.service';

jest.mock('@/lib/api/client', () => ({
  apiClient: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

const getMock = jest.mocked(apiClient.get);
const postMock = jest.mocked(apiClient.post);
const patchMock = jest.mocked(apiClient.patch);
const deleteMock = jest.mocked(apiClient.delete);

const row = {
  id: 't1',
  userId: 'u1',
  periodId: 'p1',
  categoryId: 'c1',
  type: 'expense' as const,
  description: 'Makan siang',
  amount: 1500.6,
  transactionDate: '2026-12-15',
  createdAt: '2026-12-15T10:00:00Z',
  updatedAt: '2026-12-15T10:00:00Z',
};

const input = {
  periodId: 'p1',
  categoryId: 'c1',
  type: 'expense' as const,
  description: '  Makan siang  ',
  amount: 1501,
  transactionDate: new Date(2026, 11, 15),
};

describe('toTransaction', () => {
  it('memetakan response backend ke model', () => {
    const mapped = toTransaction(row);
    expect(mapped).toMatchObject({
      id: 't1',
      userId: 'u1',
      periodId: 'p1',
      categoryId: 'c1',
      description: 'Makan siang',
      amount: 1501,
    });
    expect(mapped.transactionDate.getDate()).toBe(15);
    expect(mapped.createdAt).toBeInstanceOf(Date);
  });

  it('memakai default description kosong', () => {
    expect(toTransaction({ ...row, description: null as unknown as string }).description).toBe('');
  });
});

describe('transactionsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('list mengirim query params dan memetakan halaman', async () => {
    getMock.mockResolvedValue({
      items: [row],
      nextOffset: 10,
      hasMore: true,
    } as never);
    const result = await transactionsService.list(
      {
        periodId: 'p1',
        categoryId: 'c1',
        type: 'income',
        search: '  kopi ',
        ascending: true,
      },
      { limit: 10, offset: 20 },
    );
    expect(result.items[0].id).toBe('t1');
    expect(result.nextOffset).toBe(10);
    expect(result.hasMore).toBe(true);
    expect(getMock).toHaveBeenCalledWith('/api/v1/transactions', {
      params: {
        periodId: 'p1',
        categoryId: 'c1',
        type: 'income',
        search: 'kopi',
        ascending: 'true',
        limit: 10,
        offset: 20,
      },
    });
  });

  it('list memakai default halaman dan data kosong', async () => {
    getMock.mockResolvedValue({ items: null, nextOffset: null, hasMore: false } as never);
    const result = await transactionsService.list({});
    expect(result).toEqual({ items: [], nextOffset: null, hasMore: false });
    expect(getMock).toHaveBeenCalledWith('/api/v1/transactions', {
      params: {
        periodId: undefined,
        categoryId: undefined,
        type: undefined,
        search: undefined,
        ascending: undefined,
        limit: 10,
        offset: 0,
      },
    });
    getMock.mockResolvedValueOnce({ items: [], nextOffset: null, hasMore: false } as never);
    await expect(transactionsService.list({}, {})).resolves.toEqual({
      items: [],
      nextOffset: null,
      hasMore: false,
    });
  });

  it('getById memanggil endpoint detail', async () => {
    getMock.mockResolvedValue(row as never);
    await expect(transactionsService.getById('t1')).resolves.toMatchObject({ id: 't1' });
    expect(getMock).toHaveBeenCalledWith('/api/v1/transactions/t1');
  });

  it('create dan update mengirim payload yang benar', async () => {
    postMock.mockResolvedValue(row as never);
    patchMock.mockResolvedValue(row as never);

    await transactionsService.create(input);
    expect(postMock).toHaveBeenCalledWith('/api/v1/transactions', {
      periodId: 'p1',
      categoryId: 'c1',
      type: 'expense',
      description: 'Makan siang',
      amount: 1501,
      transactionDate: '2026-12-15',
    });

    await transactionsService.update('t1', { ...input, description: 'Makan malam', amount: 2000 });
    expect(patchMock).toHaveBeenCalledWith('/api/v1/transactions/t1', {
      periodId: 'p1',
      categoryId: 'c1',
      type: 'expense',
      description: 'Makan malam',
      amount: 2000,
      transactionDate: '2026-12-15',
    });
  });

  it('remove memanggil endpoint delete', async () => {
    deleteMock.mockResolvedValue(undefined as never);
    await transactionsService.remove('t1');
    expect(deleteMock).toHaveBeenCalledWith('/api/v1/transactions/t1');
  });
});
