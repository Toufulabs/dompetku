import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook, waitFor } from '@testing-library/react-native';
import { useCurrencyOptions } from '@/hooks/use-currencies';
import { FALLBACK_CURRENCY_OPTIONS } from '@/lib/currency-catalog';
import { currencyService } from '@/services/currency.service';
import { createQueryWrapper } from '../test-utils/query-wrapper';

jest.mock('@/lib/config', () => ({ isApiConfigured: true }));
jest.mock('@/services/currency.service', () => ({ currencyService: { list: jest.fn() } }));

const listMock = jest.mocked(currencyService.list);

describe('useCurrencyOptions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('memakai daftar dari backend saat berhasil', async () => {
    const options = [{ value: 'IDR', label: 'IDR - Rupiah' }];
    listMock.mockResolvedValue(options);
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useCurrencyOptions(), { wrapper });
    await waitFor(() => expect(result.current).toEqual(options));
  });

  it('fallback ke katalog bawaan saat gagal atau belum termuat', async () => {
    listMock.mockRejectedValue(new Error('jaringan'));
    const { Wrapper: wrapper } = createQueryWrapper();
    const { result } = await renderHook(() => useCurrencyOptions(), { wrapper });
    await waitFor(() => expect(listMock).toHaveBeenCalled());
    expect(result.current).toEqual(FALLBACK_CURRENCY_OPTIONS);
    expect(result.current.length).toBe(178);
  });
});
