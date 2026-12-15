import { toApiError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import type { Category, CategoryInput, CategoryRow } from '@/types';

const TABLE = 'categories';

const CATEGORY_DELETE_MESSAGES = {
  '23503': 'Kategori masih dipakai transaksi sehingga tidak bisa dihapus.',
};

/** Baris PostgREST -> objek domain. */
export const toCategory = (row: CategoryRow): Category => ({
  id: row.id,
  userId: row.user_id,
  name: row.name,
  type: row.type,
  icon: row.icon ?? 'label',
  color: row.color ?? '#888888',
  isSystem: row.user_id === null,
});

/** Kategori bawaan sistem + kategori milik pengguna, urut nama. */
const list = async (userId: string): Promise<Category[]> => {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .or(`user_id.is.null,user_id.eq.${userId}`)
    .order('name', { ascending: true });

  if (error) throw toApiError(error);
  return ((data ?? []) as CategoryRow[]).map(toCategory);
};

const create = async (userId: string, input: CategoryInput): Promise<Category> => {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      user_id: userId,
      name: input.name,
      type: input.type,
      icon: input.icon ?? 'label',
      color: input.color,
    })
    .select()
    .single();

  if (error) throw toApiError(error, { '23505': 'Kategori dengan nama itu sudah ada.' });
  return toCategory(data as CategoryRow);
};

const update = async (id: string, input: Omit<CategoryInput, 'type'>): Promise<Category> => {
  const { data, error } = await supabase
    .from(TABLE)
    .update({
      name: input.name,
      icon: input.icon ?? 'label',
      color: input.color,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw toApiError(error, { '23505': 'Kategori dengan nama itu sudah ada.' });
  return toCategory(data as CategoryRow);
};

const remove = async (id: string): Promise<void> => {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw toApiError(error, CATEGORY_DELETE_MESSAGES);
};

export const categoriesService = {
  list,
  create,
  update,
  remove,
};
