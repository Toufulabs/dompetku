import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { supabase } from '@/lib/supabase';
import { periodsService } from '@/services/periods.service';
import type { PeriodRow } from '@/types';

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn() },
}));

const fromCall = jest.mocked(supabase.from) as unknown as jest.Mock<(...args: any[]) => any>;

const createQuery = (result: { data?: unknown; error?: unknown }) => {
  const query: Record<string, unknown> = {};
  const chain = ['select', 'order', 'eq', 'insert', 'update', 'delete'] as const;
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

const row: PeriodRow = { id: 'p1', user_id: 'u1', name: 'Periode 1', sort_order: 1 };

describe('periodsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('list mengembalikan periode yang ada', async () => {
    const query = createQuery({ data: [row], error: null });
    fromCall.mockReturnValue(query);
    const result = await periodsService.list('u1');
    expect(result).toEqual([{ id: 'p1', userId: 'u1', name: 'Periode 1', sortOrder: 1 }]);
    expect(query.eq).toHaveBeenCalledWith('user_id', 'u1');
    expect(query.order).toHaveBeenCalledWith('sort_order', { ascending: true });
    expect(query.order).toHaveBeenCalledWith('created_at', { ascending: true });
  });

  it('list membuat periode default bila kosong', async () => {
    const emptyQuery = createQuery({ data: [], error: null });
    const insertQuery = createQuery({ data: row, error: null });
    const filledQuery = createQuery({ data: [row], error: null });
    fromCall
      .mockReturnValueOnce(emptyQuery)
      .mockReturnValueOnce(insertQuery)
      .mockReturnValueOnce(filledQuery);

    const result = await periodsService.list('u1');
    expect(result).toHaveLength(1);
    expect(insertQuery.insert).toHaveBeenCalledWith({
      user_id: 'u1',
      name: 'Periode 1',
      sort_order: 1,
    });
  });

  it('list melempar error saat fetch gagal', async () => {
    fromCall.mockReturnValue(createQuery({ error: { message: 'gagal' } }));
    await expect(periodsService.list('u1')).rejects.toMatchObject({ message: 'gagal' });
  });

  it('create memetakan hasil dan error 23505', async () => {
    const query = createQuery({ data: row, error: null });
    fromCall.mockReturnValue(query);
    const created = await periodsService.create('u1', { name: 'Periode 1', sortOrder: 1 });
    expect(created.sortOrder).toBe(1);
    expect(query.insert).toHaveBeenCalledWith({
      user_id: 'u1',
      name: 'Periode 1',
      sort_order: 1,
    });

    fromCall.mockReturnValue(createQuery({ error: { code: '23505' } }));
    await expect(
      periodsService.create('u1', { name: 'Periode 1', sortOrder: 1 }),
    ).rejects.toMatchObject({ message: 'Nama periode itu sudah dipakai.' });
  });

  it('update dan remove bekerja', async () => {
    const updateQuery = createQuery({ data: row, error: null });
    fromCall.mockReturnValueOnce(updateQuery);
    const updated = await periodsService.update('p1', { name: 'Baru', sortOrder: 2 });
    expect(updated.id).toBe('p1');
    expect(updateQuery.update).toHaveBeenCalledWith({ name: 'Baru', sort_order: 2 });
    expect(updateQuery.eq).toHaveBeenCalledWith('id', 'p1');

    fromCall.mockReturnValueOnce(createQuery({ error: { code: '23505' } }));
    await expect(
      periodsService.update('p1', { name: 'Baru', sortOrder: 2 }),
    ).rejects.toMatchObject({ message: 'Nama periode itu sudah dipakai.' });

    const removeQuery = createQuery({ error: null });
    fromCall.mockReturnValueOnce(removeQuery);
    await periodsService.remove('p1');
    expect(removeQuery.delete).toHaveBeenCalled();
    expect(removeQuery.eq).toHaveBeenCalledWith('id', 'p1');

    fromCall.mockReturnValueOnce(createQuery({ error: { code: '23503' } }));
    await expect(periodsService.remove('p1')).rejects.toMatchObject({
      message: 'Periode masih dipakai transaksi sehingga tidak bisa dihapus.',
    });
  });

describe('periodsService data null', () => {
  it('memakai array kosong saat data null lalu membuat periode default', async () => {
    fromCall
      .mockReturnValueOnce(createQuery({ data: null, error: null }))
      .mockReturnValueOnce(createQuery({ data: row, error: null }))
      .mockReturnValueOnce(createQuery({ data: [row], error: null }));
    const result = await periodsService.list('u1');
    expect(result).toHaveLength(1);
  });
});
});
