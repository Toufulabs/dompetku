import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { apiClient } from '@/lib/api/client';
import { categoriesService, toCategory } from '@/services/categories.service';

jest.mock('@/lib/api/client', () => ({
  apiClient: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

const getMock = jest.mocked(apiClient.get);
const postMock = jest.mocked(apiClient.post);
const patchMock = jest.mocked(apiClient.patch);
const deleteMock = jest.mocked(apiClient.delete);

const row = {
  id: 'c1',
  userId: 'u1',
  name: 'Makanan',
  type: 'expense' as const,
  icon: 'label',
  color: '#FF0000',
  isSystem: false,
};

describe('toCategory', () => {
  it('memetakan row dan default', () => {
    expect(toCategory(row)).toEqual(row);
    expect(toCategory({ ...row, userId: null, isSystem: true })).toMatchObject({ userId: null, isSystem: true });
  });

  it('memakai default saat icon/color kosong', () => {
    expect(toCategory({ ...row, icon: '', color: '' })).toMatchObject({
      icon: 'label',
      color: '#888888',
    });
  });
});

describe('categoriesService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('list mengambil kategori dari backend', async () => {
    getMock.mockResolvedValue({ items: [row] } as never);
    const result = await categoriesService.list();
    expect(result).toEqual([row]);
    expect(getMock).toHaveBeenCalledWith('/api/v1/categories');
  });

  it('list mengembalikan array kosong bila items null', async () => {
    getMock.mockResolvedValue({ items: null } as never);
    await expect(categoriesService.list()).resolves.toEqual([]);
  });

  it('create mengirim payload dengan default icon', async () => {
    postMock.mockResolvedValue(row as never);
    const created = await categoriesService.create({
      name: 'Makanan',
      type: 'expense',
      color: '#FF0000',
    });
    expect(created.id).toBe('c1');
    expect(postMock).toHaveBeenCalledWith('/api/v1/categories', {
      name: 'Makanan',
      type: 'expense',
      icon: 'label',
      color: '#FF0000',
    });
  });

  it('update dan remove memanggil endpoint yang benar', async () => {
    patchMock.mockResolvedValue(row as never);
    deleteMock.mockResolvedValue(undefined as never);
    const updated = await categoriesService.update('c1', {
      name: 'Makanan',
      icon: 'fast-food',
      color: '#00FF00',
    });
    expect(updated.id).toBe('c1');
    expect(patchMock).toHaveBeenCalledWith('/api/v1/categories/c1', {
      name: 'Makanan',
      icon: 'fast-food',
      color: '#00FF00',
    });

    await categoriesService.update('c1', { name: 'Makanan', color: '#00FF00' });
    expect(patchMock).toHaveBeenLastCalledWith('/api/v1/categories/c1', {
      name: 'Makanan',
      icon: 'label',
      color: '#00FF00',
    });

    await categoriesService.remove('c1');
    expect(deleteMock).toHaveBeenCalledWith('/api/v1/categories/c1');
  });
});
