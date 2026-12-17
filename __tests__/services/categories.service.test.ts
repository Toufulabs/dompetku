import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { supabase } from '@/lib/supabase';
import { categoriesService, toCategory } from '@/services/categories.service';
import type { CategoryRow } from '@/types';

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn() },
}));

const fromMock = jest.mocked(supabase.from);
const fromCall = fromMock as unknown as jest.Mock<(...args: any[]) => any>;

const createQuery = (result: { data?: unknown; error?: unknown }) => {
  const query: Record<string, unknown> = {};
  const chain = ['select', 'or', 'order', 'eq', 'insert', 'update', 'delete'] as const;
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

const row: CategoryRow = {
  id: 'c1',
  user_id: 'u1',
  name: 'Makanan',
  type: 'expense',
  icon: 'label',
  color: '#FF0000',
};

describe('toCategory', () => {
  it('memetakan row dan default', () => {
    expect(toCategory(row)).toEqual({
      id: 'c1',
      userId: 'u1',
      name: 'Makanan',
      type: 'expense',
      icon: 'label',
      color: '#FF0000',
      isSystem: false,
    });
    expect(
      toCategory({ ...row, user_id: null, icon: '', color: '' }),
    ).toMatchObject({ icon: '', color: '', isSystem: true });
  });

  it('memakai default saat icon/color kosong', () => {
    const mapped = toCategory({ ...row, icon: null as unknown as string, color: null as unknown as string });
    expect(mapped.icon).toBe('label');
    expect(mapped.color).toBe('#888888');
  });
});

describe('categoriesService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('list mengambil kategori milik user dan sistem', async () => {
    const query = createQuery({ data: [row], error: null });
    fromCall.mockReturnValue(query);
    const result = await categoriesService.list('u1');
    expect(result).toHaveLength(1);
    expect(fromCall).toHaveBeenCalledWith('categories');
    expect(query.select).toHaveBeenCalledWith('*');
    expect(query.or).toHaveBeenCalledWith('user_id.is.null,user_id.eq.u1');
    expect(query.order).toHaveBeenCalledWith('name', { ascending: true });
  });

  it('list melempar error dan data null', async () => {
    fromCall.mockReturnValue(createQuery({ data: null, error: null }));
    await expect(categoriesService.list('u1')).resolves.toEqual([]);

    fromCall.mockReturnValue(createQuery({ error: { message: 'boom' } }));
    await expect(categoriesService.list('u1')).rejects.toMatchObject({ message: 'boom' });
  });

  it('create mengirim payload dengan default icon', async () => {
    const query = createQuery({ data: row, error: null });
    fromCall.mockReturnValue(query);
    const created = await categoriesService.create('u1', {
      name: 'Makanan',
      type: 'expense',
      color: '#FF0000',
    });
    expect(created.id).toBe('c1');
    expect(query.insert).toHaveBeenCalledWith({
      user_id: 'u1',
      name: 'Makanan',
      type: 'expense',
      icon: 'label',
      color: '#FF0000',
    });
    expect(query.single).toHaveBeenCalled();
  });

  it('create memakai ikon kustom dan menerjemahkan error 23505', async () => {
    const query = createQuery({ error: { code: '23505', message: 'duplicate' } });
    fromCall.mockReturnValue(query);
    await expect(
      categoriesService.create('u1', { name: 'X', type: 'income', color: '#000', icon: 'star' }),
    ).rejects.toMatchObject({ message: 'Kategori dengan nama itu sudah ada.' });
    expect(query.insert).toHaveBeenCalledWith(expect.objectContaining({ icon: 'star' }));
  });

  it('update mengirim nama, icon, color dan eq id', async () => {
    const query = createQuery({ data: row, error: null });
    fromCall.mockReturnValue(query);
    const updated = await categoriesService.update('c1', { name: 'Baru', color: '#00FF00' });
    expect(updated.name).toBe('Makanan');
    expect(query.update).toHaveBeenCalledWith({
      name: 'Baru',
      icon: 'label',
      color: '#00FF00',
    });
    expect(query.eq).toHaveBeenCalledWith('id', 'c1');
  });

  it('update menerjemahkan error 23505', async () => {
    fromCall.mockReturnValue(createQuery({ error: { code: '23505' } }));
    await expect(
      categoriesService.update('c1', { name: 'Baru', color: '#000' }),
    ).rejects.toMatchObject({ message: 'Kategori dengan nama itu sudah ada.' });
  });

  it('remove memanggil delete eq id dan menerjemahkan 23503', async () => {
    const query = createQuery({ error: null });
    fromCall.mockReturnValue(query);
    await categoriesService.remove('c1');
    expect(query.delete).toHaveBeenCalled();
    expect(query.eq).toHaveBeenCalledWith('id', 'c1');

    fromCall.mockReturnValue(createQuery({ error: { code: '23503' } }));
    await expect(categoriesService.remove('c1')).rejects.toMatchObject({
      message: 'Kategori masih dipakai transaksi sehingga tidak bisa dihapus.',
    });
  });
});
