import { useQuery } from '@tanstack/react-query';
import { isApiConfigured } from '@/lib/config';
import { FALLBACK_CURRENCY_OPTIONS } from '@/lib/currency-catalog';
import type { ProfileOption } from '@/lib/profile-options';
import { queryKeys } from '@/lib/query-keys';
import { currencyService } from '@/services/currency.service';

const CURRENCIES_STALE_TIME_MS = 24 * 60 * 60 * 1000;

export const useCurrencyOptions = (): ProfileOption[] => {
  const currenciesQuery = useQuery({
    queryKey: queryKeys.currencies.list,
    queryFn: currencyService.list,
    enabled: isApiConfigured,
    staleTime: CURRENCIES_STALE_TIME_MS,
  });

  return currenciesQuery.data ?? FALLBACK_CURRENCY_OPTIONS;
};
