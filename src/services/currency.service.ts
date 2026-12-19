import { apiClient } from '@/lib/api/client';
import type { ProfileOption } from '@/lib/profile-options';

interface CurrencyResponse {
  currencies: { code: string; name: string }[];
}

const list = async (): Promise<ProfileOption[]> => {
  const data = await apiClient.get<CurrencyResponse>('/api/v1/currencies', { withAuth: false });
  return data.currencies.map(({ code, name }) => ({ value: code, label: `${code} - ${name}` }));
};

export const currencyService = {
  list,
};
