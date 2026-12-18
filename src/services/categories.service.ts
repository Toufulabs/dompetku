import { apiClient } from '@/lib/api/client';
import type { Category, CategoryInput, TransactionType } from '@/types';

interface CategoryResponse {
  id: string;
  userId: string | null;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  isSystem: boolean;
}

interface CategoryListResponse {
  items: CategoryResponse[];
}

export const toCategory = (row: CategoryResponse): Category => ({
  id: row.id,
  userId: row.userId,
  name: row.name,
  type: row.type,
  icon: row.icon || 'label',
  color: row.color || '#888888',
  isSystem: row.isSystem,
});

const list = async (): Promise<Category[]> => {
  const data = await apiClient.get<CategoryListResponse>('/api/v1/categories');
  return (data.items ?? []).map(toCategory);
};

const create = async (input: CategoryInput): Promise<Category> => {
  const data = await apiClient.post<CategoryResponse>('/api/v1/categories', {
    name: input.name,
    type: input.type,
    icon: input.icon ?? 'label',
    color: input.color,
  });
  return toCategory(data);
};

const update = async (id: string, input: Omit<CategoryInput, 'type'>): Promise<Category> => {
  const data = await apiClient.patch<CategoryResponse>(`/api/v1/categories/${id}`, {
    name: input.name,
    icon: input.icon ?? 'label',
    color: input.color,
  });
  return toCategory(data);
};

const remove = async (id: string): Promise<void> => {
  await apiClient.delete<void>(`/api/v1/categories/${id}`);
};

export const categoriesService = {
  list,
  create,
  update,
  remove,
};
