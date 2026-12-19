import { describe, expect, it, jest } from '@jest/globals';
import { apiClient } from '@/lib/api/client';
import { currencyService } from '@/services/currency.service';

jest.mock('@/lib/api/client', () => ({
  apiClient: { get: jest.fn() },
}));

const getMock = jest.mocked(apiClient.get);

describe('currencyService', () => {
  it('mengambil daftar mata uang dari backend tanpa auth', async () => {
    getMock.mockResolvedValue({
      currencies: [
        { code: 'IDR', name: 'Rupiah' },
        { code: 'USD', name: 'US Dollar' },
      ],
    } as never);
    await expect(currencyService.list()).resolves.toEqual([
      { value: 'IDR', label: 'IDR - Rupiah' },
      { value: 'USD', label: 'USD - US Dollar' },
    ]);
    expect(getMock).toHaveBeenCalledWith('/api/v1/currencies', { withAuth: false });
  });
});
