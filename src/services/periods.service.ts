import { apiClient } from '@/lib/api/client';
import type { Period, PeriodInput } from '@/types';

interface PeriodResponse {
  id: string;
  userId: string;
  name: string;
  sortOrder: number;
}

interface PeriodListResponse {
  items: PeriodResponse[];
}

const toPeriod = (row: PeriodResponse): Period => ({
  id: row.id,
  userId: row.userId,
  name: row.name,
  sortOrder: row.sortOrder,
});

const list = async (): Promise<Period[]> => {
  const data = await apiClient.get<PeriodListResponse>('/api/v1/periods');
  return (data.items ?? []).map(toPeriod);
};

const create = async (input: PeriodInput): Promise<Period> => {
  const data = await apiClient.post<PeriodResponse>('/api/v1/periods', {
    name: input.name,
    sortOrder: input.sortOrder,
  });
  return toPeriod(data);
};

const update = async (id: string, input: PeriodInput): Promise<Period> => {
  const data = await apiClient.patch<PeriodResponse>(`/api/v1/periods/${id}`, {
    name: input.name,
    sortOrder: input.sortOrder,
  });
  return toPeriod(data);
};

const remove = async (id: string): Promise<void> => {
  await apiClient.delete<void>(`/api/v1/periods/${id}`);
};

export const periodsService = {
  list,
  create,
  update,
  remove,
};
