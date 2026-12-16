import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { AmountField } from '@/components/ui/amount-field';
import { Button } from '@/components/ui/button';
import { DatePickerSheet } from '@/components/ui/date-picker-sheet';
import { OptionSheet } from '@/components/ui/option-sheet';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { SelectField } from '@/components/ui/select-field';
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
  transaction?: Transaction | null;
}

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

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

        <SelectField
          label="Periode"
          icon="calendar-outline"
          value={selectedPeriod?.name ?? null}
          placeholder="Pilih periode"
          onPress={() => setActiveSheet('period')}
        />

        <SelectField
          label="Kategori"
          icon="pricetag-outline"
          value={selectedCategory?.name ?? null}
          placeholder="Pilih kategori"
          error={errors.category}
          onPress={() => setActiveSheet('category')}
        />

        <SelectField
          label="Tanggal"
          icon="calendar-clear-outline"
          value={formatDate(date)}
          placeholder="Pilih tanggal"
          onPress={() => setActiveSheet('date')}
        />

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
