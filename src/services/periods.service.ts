import { toApiError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import type { Period, PeriodInput, PeriodRow } from '@/types';

const TABLE = 'periods';
const DEFAULT_PERIOD_NAME = 'Periode 1';

const PERIOD_DELETE_MESSAGES = {
  '23503': 'Periode masih dipakai transaksi sehingga tidak bisa dihapus.',
};

const toPeriod = (row: PeriodRow): Period => ({
  id: row.id,
  userId: row.user_id,
  name: row.name,
  sortOrder: row.sort_order,
});

const fetchPeriods = async (userId: string): Promise<Period[]> => {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('user_id', userId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw toApiError(error);
  return ((data ?? []) as PeriodRow[]).map(toPeriod);
};

/** Daftar periode milik pengguna; kalau kosong dibuatkan "Periode 1". */
const list = async (userId: string): Promise<Period[]> => {
  const periods = await fetchPeriods(userId);
  if (periods.length > 0) return periods;

  await create(userId, { name: DEFAULT_PERIOD_NAME, sortOrder: 1 });
  return fetchPeriods(userId);
};

const create = async (userId: string, input: PeriodInput): Promise<Period> => {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({ user_id: userId, name: input.name, sort_order: input.sortOrder })
    .select()
    .single();

  if (error) throw toApiError(error, { '23505': 'Nama periode itu sudah dipakai.' });
  return toPeriod(data as PeriodRow);
};

const update = async (id: string, input: PeriodInput): Promise<Period> => {
  const { data, error } = await supabase
    .from(TABLE)
    .update({ name: input.name, sort_order: input.sortOrder })
    .eq('id', id)
    .select()
    .single();

  if (error) throw toApiError(error, { '23505': 'Nama periode itu sudah dipakai.' });
  return toPeriod(data as PeriodRow);
};

const remove = async (id: string): Promise<void> => {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw toApiError(error, PERIOD_DELETE_MESSAGES);
};

export const periodsService = {
  list,
  create,
  update,
  remove,
};
