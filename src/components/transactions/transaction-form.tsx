import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { AmountField } from '@/components/ui/amount-field';
import { Button } from '@/components/ui/button';
import { DatePickerSheet } from '@/components/ui/date-picker-sheet';
import { FilterChip } from '@/components/ui/filter-chip';
import { OptionSheet } from '@/components/ui/option-sheet';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { TextField } from '@/components/ui/text-field';
import { useCategories } from '@/hooks/use-categories';
import { usePeriods } from '@/hooks/use-periods';
import { useActivePeriod } from '@/hooks/use-summary';
import {
  useCreateTransaction,
  useDeleteTransaction,
  useUpdateTransaction,
} from '@/hooks/use-transactions';
import { formatDate } from '@/lib/utils/format';
import { confirm } from '@/stores/confirm-store';
import type { Transaction, TransactionInput, TransactionType } from '@/types';

interface TransactionFormProps {
  /** Diisi saat mode edit. */
  transaction?: Transaction | null;
}

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

/** Form tambah/edit transaksi; dipakai dua route sekaligus. */
export const TransactionForm = ({ transaction }: TransactionFormProps) => {
  const router = useRouter();
  const isEditing = Boolean(transaction);

  const { activePeriod } = useActivePeriod();
  const periodsQuery = usePeriods();
  const categoriesQuery = useCategories();
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  const deleteTransaction = useDeleteTransaction();

  const periods = periodsQuery.data ?? [];
  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);

  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'expense');
  const [amount, setAmount] = useState(transaction?.amount ?? 0);
  const [description, setDescription] = useState(transaction?.description ?? '');
  const [periodId, setPeriodId] = useState<string | null>(transaction?.periodId ?? null);
  const [categoryId, setCategoryId] = useState<string | null>(transaction?.categoryId ?? null);
  const [date, setDate] = useState<Date>(transaction?.transactionDate ?? new Date());
  const [errors, setErrors] = useState<{ amount?: string; description?: string; category?: string }>({});
  const [activeSheet, setActiveSheet] = useState<'period' | 'category' | 'date' | null>(null);

  const categoriesForType = useMemo(
    () => categories.filter((category) => category.type === type),
    [categories, type],
  );

  // Periode mengikuti pilihan pengguna, atau periode aktif di dashboard.
  const resolvedPeriodId = periodId ?? activePeriod?.id ?? null;
  const selectedCategory = categories.find((category) => category.id === categoryId) ?? null;
  const selectedPeriod = periods.find((period) => period.id === resolvedPeriodId) ?? null;
  const isSaving = createTransaction.isPending || updateTransaction.isPending;

  const validate = (): boolean => {
    const nextErrors: typeof errors = {};
    if (amount <= 0) nextErrors.amount = 'Jumlah harus lebih dari 0.';
    if (description.trim().length < 2) nextErrors.description = 'Deskripsi minimal 2 karakter.';
    if (!categoryId) nextErrors.category = 'Pilih kategori terlebih dahulu.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    const input: TransactionInput = {
      periodId: resolvedPeriodId as string,
      categoryId,
      type,
      description: description.trim(),
      amount,
      transactionDate: date,
    };

    try {
      if (transaction) {
        await updateTransaction.mutateAsync({ id: transaction.id, input });
      } else {
        await createTransaction.mutateAsync(input);
      }
      router.back();
    } catch {
      // Pesan kegagalan sudah ditampilkan lewat toast di hook.
    }
  };

  const handleDelete = async () => {
    if (!transaction) return;
    const confirmed = await confirm({
      title: 'Hapus Transaksi?',
      message: 'Transaksi yang dihapus tidak dapat dikembalikan.',
      confirmLabel: 'Hapus',
      destructive: true,
    });
    if (!confirmed) return;

    try {
      await deleteTransaction.mutateAsync(transaction.id);
      router.back();
    } catch {
      // Ditangani toast.
    }
  };

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView
        contentContainerClassName="gap-5 px-5 pb-12 pt-4"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <SegmentedControl
          options={TYPE_OPTIONS}
          value={type}
          onChange={(nextType) => {
            setType(nextType);
            // Kategori selalu dipilih ulang karena daftarnya per tipe.
            setCategoryId(null);
          }}
        />

        <AmountField
          value={amount}
          onChange={setAmount}
          error={errors.amount}
          helper="Masukkan angka tanpa titik, pemisah ribuan otomatis."
        />

        <TextField
          label="Deskripsi"
          value={description}
          onChangeText={(text) => {
            setDescription(text);
            if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
          }}
          placeholder="Contoh: makan siang di kantin"
          maxLength={140}
          error={errors.description}
        />

        <View>
          <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Periode
          </Text>
          <View className="flex-row">
            <FilterChip
              icon="calendar-outline"
              label={selectedPeriod?.name ?? 'Pilih periode'}
              isActive={Boolean(selectedPeriod)}
              onPress={() => setActiveSheet('period')}
            />
          </View>
        </View>

        <View>
          <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Kategori
          </Text>
          <View className="flex-row">
            <FilterChip
              icon="pricetag-outline"
              label={selectedCategory?.name ?? 'Pilih kategori'}
              isActive={Boolean(selectedCategory)}
              onPress={() => setActiveSheet('category')}
            />
          </View>
          {errors.category ? (
            <Text className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.category}
            </Text>
          ) : null}
        </View>

        <View>
          <Text className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Tanggal
          </Text>
          <Button
            label={formatDate(date)}
            variant="outline"
            icon={<Ionicons name="calendar-clear-outline" size={16} color="#64748B" />}
            onPress={() => setActiveSheet('date')}
            className="justify-start"
          />
        </View>

        <Button
          label={isEditing ? 'Simpan Perubahan' : 'Simpan Transaksi'}
          onPress={handleSubmit}
          isLoading={isSaving}
          size="lg"
          fullWidth
          className="mt-2"
        />

        {isEditing ? (
          <Button
            label="Hapus Transaksi"
            variant="ghost"
            onPress={handleDelete}
            isLoading={deleteTransaction.isPending}
            fullWidth
          />
        ) : null}
      </ScrollView>

      <OptionSheet
        visible={activeSheet === 'period'}
        title="Pilih Periode"
        options={periods.map((period) => ({ value: period.id, label: period.name }))}
        selectedValue={resolvedPeriodId}
        onSelect={setPeriodId}
        onClose={() => setActiveSheet(null)}
      />

      <OptionSheet
        visible={activeSheet === 'category'}
        title="Pilih Kategori"
        options={categoriesForType.map((category) => ({
          value: category.id,
          label: category.name,
        }))}
        selectedValue={categoryId}
        onSelect={setCategoryId}
        onClose={() => setActiveSheet(null)}
      />

      <DatePickerSheet
        visible={activeSheet === 'date'}
        value={date}
        onSelect={setDate}
        onClose={() => setActiveSheet(null)}
      />
    </View>
  );
};
