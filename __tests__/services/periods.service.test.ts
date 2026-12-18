import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { apiClient } from '@/lib/api/client';
import { periodsService } from '@/services/periods.service';

jest.mock('@/lib/api/client', () => ({
  apiClient: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

const getMock = jest.mocked(apiClient.get);
const postMock = jest.mocked(apiClient.post);
const patchMock = jest.mocked(apiClient.patch);
const deleteMock = jest.mocked(apiClient.delete);

const row = { id: 'p1', userId: 'u1', name: 'Periode 1', sortOrder: 1 };

describe('periodsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('list mengembalikan periode dari backend', async () => {
    getMock.mockResolvedValue({ items: [row] } as never);
    await expect(periodsService.list()).resolves.toEqual([row]);
    expect(getMock).toHaveBeenCalledWith('/api/v1/periods');
  });

  it('list mengembalikan array kosong bila items null', async () => {
    getMock.mockResolvedValue({ items: null } as never);
    await expect(periodsService.list()).resolves.toEqual([]);
  });

  it('create mengirim payload yang benar', async () => {
    postMock.mockResolvedValue(row as never);
    const created = await periodsService.create({ name: 'Periode 1', sortOrder: 1 });
    expect(created.sortOrder).toBe(1);
    expect(postMock).toHaveBeenCalledWith('/api/v1/periods', {
      name: 'Periode 1',
      sortOrder: 1,
    });
  });

  it('update dan remove bekerja', async () => {
    patchMock.mockResolvedValue({ ...row, name: 'Baru' } as never);
    deleteMock.mockResolvedValue(undefined as never);
    const updated = await periodsService.update('p1', { name: 'Baru', sortOrder: 2 });
    expect(updated.name).toBe('Baru');
    expect(patchMock).toHaveBeenCalledWith('/api/v1/periods/p1', {
      name: 'Baru',
      sortOrder: 2,
    });

    await periodsService.remove('p1');
    expect(deleteMock).toHaveBeenCalledWith('/api/v1/periods/p1');
  });
});
